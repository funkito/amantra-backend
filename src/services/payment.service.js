import { createHash } from 'node:crypto';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../lib/app-error.js';
import { createSha256Signature, timingSafeEqualHex } from '../lib/signature.js';
import { paymentRepository } from '../repositories/payment.repository.js';

function buildPaymentReference(orderId) {
  return `AMANTRA-${orderId}-${Date.now()}`;
}

function normalizeProviderSignature(signatureHeader) {
  if (!signatureHeader) {
    return '';
  }

  const trimmed = signatureHeader.trim();

  if (trimmed.includes(',')) {
    const segments = trimmed.split(',').map((segment) => segment.trim());
    const v1Segment = segments.find((segment) => segment.toLowerCase().startsWith('v1='));

    if (v1Segment) {
      return v1Segment.slice(3).trim();
    }
  }

  if (trimmed.toLowerCase().startsWith('sha256=')) {
    return trimmed.slice(7).trim();
  }

  return trimmed;
}

function extractNestedString(payload, paths) {
  for (const path of paths) {
    const value = path.reduce((current, key) => {
      if (current && typeof current === 'object' && key in current) {
        return current[key];
      }

      return undefined;
    }, payload);

    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function mapBoldEventToOrderStatus(eventName) {
  const normalized = (eventName || '').toLowerCase();

  if (normalized.includes('approved') || normalized.includes('paid') || normalized.includes('succeeded')) {
    return 'processing';
  }

  if (normalized.includes('rejected') || normalized.includes('failed') || normalized.includes('expired')) {
    return 'cancelled';
  }

  return null;
}

function buildBoldHeaders() {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${env.BOLD_SECRET_KEY}`,
    'x-bold-identity-key': env.BOLD_IDENTITY_KEY,
  };
}

function buildBoldLinkRequest(order, payload, paymentReference) {
  return {
    amount: {
      currency: 'COP',
      total: Number(order.total).toFixed(2),
    },
    description: payload.description,
    reference: paymentReference,
    customer: {
      email: payload.customerEmail || order.user.email,
      full_name: payload.customerName || order.user.name || '',
    },
    webhook_url: payload.webhookUrl || env.BOLD_WEBHOOK_URL || null,
    redirect_url: payload.returnUrl || env.BOLD_RETURN_URL || null,
    metadata: {
      orderId: order.id,
      itemCount: order.items.length,
      ...payload.metadata,
    },
  };
}

async function requestBoldPaymentLink(requestPayload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.BOLD_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(env.BOLD_LINKS_CREATE_URL, {
      method: 'POST',
      headers: buildBoldHeaders(),
      body: JSON.stringify(requestPayload),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed = null;

    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      throw new AppError(
        parsed?.message || parsed?.error || `Bold payment link request failed with status ${response.status}`,
        502,
        parsed || rawText
      );
    }

    return parsed;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new AppError('Bold payment link request timed out', 504);
    }

    throw new AppError(
      error instanceof Error ? `Unable to reach Bold: ${error.message}` : 'Unable to reach Bold',
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}

function extractPaymentLinkFromResponse(responsePayload) {
  return (
    extractNestedString(responsePayload, [
      ['paymentLink'],
      ['payment_link'],
      ['url'],
      ['link'],
      ['data', 'paymentLink'],
      ['data', 'payment_link'],
      ['data', 'url'],
      ['data', 'link'],
    ]) || null
  );
}

function extractTransactionId(payload) {
  return (
    extractNestedString(payload, [
      ['transaction_id'],
      ['transactionId'],
      ['data', 'transaction_id'],
      ['data', 'transactionId'],
      ['data', 'id'],
      ['data', 'payment_id'],
      ['data', 'paymentId'],
    ]) || null
  );
}

async function restockCancelledOrderItems(tx, order) {
  for (const item of order.items) {
    await tx.product.update({
      where: { id: item.productId },
      data: {
        stock: {
          increment: item.quantity,
        },
      },
    });
  }
}

export const paymentService = {
  async createBoldPaymentLink(payload) {
    if (!env.BOLD_IDENTITY_KEY || !env.BOLD_SECRET_KEY) {
      throw new AppError('Bold credentials are not configured', 500);
    }

    return prisma.$transaction(async (tx) => {
      const order = await paymentRepository.findOrderById(payload.orderId, tx);

      if (!order) {
        throw new AppError('Order not found', 404);
      }

      if (order.status === 'cancelled') {
        throw new AppError('Cancelled orders cannot generate payment links', 400);
      }

      const paymentReference = order.paymentReference || buildPaymentReference(order.id);
      const requestPayload = buildBoldLinkRequest(order, payload, paymentReference);
      const providerResponse = await requestBoldPaymentLink(requestPayload);
      const linkUrl = extractPaymentLinkFromResponse(providerResponse);

      if (!linkUrl) {
        throw new AppError('Bold response did not include a payment link', 502, providerResponse);
      }

      const updatedOrder = await paymentRepository.updateOrder(
        order.id,
        {
          paymentProvider: 'bold',
          paymentMethod: 'payment_link',
          paymentReference,
          paymentLink: linkUrl,
          paymentPayload: {
            provider: 'bold',
            mode: 'payment_link',
            request: requestPayload,
            response: providerResponse,
            generatedAt: new Date().toISOString(),
          },
        },
        tx
      );

      return {
        orderId: updatedOrder.id,
        paymentReference,
        paymentLink: updatedOrder.paymentLink,
        provider: 'bold',
        providerResponse,
      };
    });
  },

  async processBoldWebhook(payload, signatureHeader, rawBody) {
    if (!env.BOLD_WEBHOOK_SECRET) {
      throw new AppError('Bold webhook secret is not configured', 500);
    }

    const eventName = payload.event || 'unknown';
    const eventId = payload.event_id || undefined;
    const subject = payload.subject || undefined;
    const orderReference =
      extractNestedString(payload, [
        ['data', 'reference'],
        ['data', 'order_reference'],
        ['data', 'orderReference'],
        ['reference'],
      ]) || undefined;
    const transactionId = extractTransactionId(payload);
    const comparableSignature = normalizeProviderSignature(signatureHeader);
    const serializedPayload = rawBody || JSON.stringify(payload);
    const expectedSignature = createSha256Signature(serializedPayload, env.BOLD_WEBHOOK_SECRET);
    const idempotencyKey =
      eventId ||
      transactionId ||
      createHash('sha256')
        .update(`${eventName}:${subject || orderReference || 'unknown'}:${serializedPayload}`)
        .digest('hex');

    if (!comparableSignature || !timingSafeEqualHex(expectedSignature, comparableSignature)) {
      await paymentRepository.createWebhookEvent({
        provider: 'bold',
        eventId,
        eventType: eventName,
        subject,
        idempotencyKey,
        signature: comparableSignature || null,
        processingStatus: 'invalid_signature',
        payload,
        errorMessage: 'Invalid webhook signature',
      });

      throw new AppError('Invalid Bold webhook signature', 401);
    }

    const existingEvent = await paymentRepository.findWebhookEventByIdempotencyKey(idempotencyKey);

    if (existingEvent) {
      return {
        ignored: true,
        reason: 'duplicate_event',
      };
    }

    return prisma.$transaction(async (tx) => {
      const order = orderReference ? await paymentRepository.findOrderByPaymentReference(orderReference, tx) : null;

      const webhookEvent = await paymentRepository.createWebhookEvent(
        {
          provider: 'bold',
          eventId,
          eventType: eventName,
          subject,
          idempotencyKey,
          orderId: order?.id ?? null,
          signature: comparableSignature,
          processingStatus: 'received',
          payload,
        },
        tx
      );

      try {
        const nextStatus = mapBoldEventToOrderStatus(eventName);

        if (order) {
          if (order.status !== 'cancelled' && nextStatus === 'cancelled') {
            await restockCancelledOrderItems(tx, order);
          }

          await paymentRepository.updateOrder(
            order.id,
            {
              ...(nextStatus ? { status: nextStatus } : {}),
              paymentProvider: 'bold',
              paymentMethod: order.paymentMethod || 'payment_link',
              paymentPayload: payload,
              ...(transactionId ? { boldTransactionId: transactionId } : {}),
            },
            tx
          );
        }

        await paymentRepository.updateWebhookEvent(
          webhookEvent.id,
          {
            processingStatus: order ? 'processed' : 'ignored',
            processedAt: new Date(),
          },
          tx
        );

        return {
          ignored: !order,
          reason: order ? null : 'order_not_found',
        };
      } catch (error) {
        await paymentRepository.updateWebhookEvent(
          webhookEvent.id,
          {
            processingStatus: 'error',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            processedAt: new Date(),
          },
          tx
        );

        throw error;
      }
    });
  },
};
