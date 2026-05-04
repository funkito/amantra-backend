import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { slugify } from '../lib/slug.js';

async function upsertTag(name) {
  const slug = slugify(name);
  return prisma.tag.upsert({
    where: { slug },
    update: { name },
    create: { name, slug },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash('secret123', 12);

  const [admin, editor, customer] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@amantra.demo' },
      update: {},
      create: {
        name: 'Admin Amantra',
        email: 'admin@amantra.demo',
        passwordHash,
        role: 'admin',
      },
    }),
    prisma.user.upsert({
      where: { email: 'editor@amantra.demo' },
      update: {},
      create: {
        name: 'Editor Amantra',
        email: 'editor@amantra.demo',
        passwordHash,
        role: 'editor',
      },
    }),
    prisma.user.upsert({
      where: { email: 'customer@amantra.demo' },
      update: {},
      create: {
        name: 'Cliente Demo',
        email: 'customer@amantra.demo',
        passwordHash,
        role: 'customer',
      },
    }),
  ]);

  const [joyasTag, ritualTag, bohemioTag] = await Promise.all([
    upsertTag('joyas'),
    upsertTag('ritual'),
    upsertTag('bohemio'),
  ]);

  const product = await prisma.product.upsert({
    where: { slug: 'anillo-demo-amatista' },
    update: {
      title: 'Anillo Demo Amatista',
      description: 'Producto demo para Amantra backend MariaDB.',
      price: new Prisma.Decimal('195000.00'),
      stock: 12,
      status: 'published',
    },
    create: {
      title: 'Anillo Demo Amatista',
      description: 'Producto demo para Amantra backend MariaDB.',
      price: new Prisma.Decimal('195000.00'),
      stock: 12,
      status: 'published',
      slug: 'anillo-demo-amatista',
    },
  });

  await prisma.productImage.deleteMany({
    where: { productId: product.id },
  });

  await prisma.productImage.createMany({
    data: [
      {
        productId: product.id,
        url: '/uploads/products/demo-anillo-1.webp',
        isPrimary: true,
        orderIndex: 0,
      },
      {
        productId: product.id,
        url: '/uploads/products/demo-anillo-2.webp',
        isPrimary: false,
        orderIndex: 1,
      },
    ],
  });

  await prisma.productTag.deleteMany({
    where: { productId: product.id },
  });

  await prisma.productTag.createMany({
    data: [
      { productId: product.id, tagId: joyasTag.id },
      { productId: product.id, tagId: ritualTag.id },
      { productId: product.id, tagId: bohemioTag.id },
    ],
  });

  const blogPost = await prisma.blogPost.upsert({
    where: { slug: 'el-arte-demo-de-la-sintonia' },
    update: {
      title: 'El arte demo de la sintonía',
      status: 'published',
      authorId: editor.id,
      content: {
        excerpt: 'Post demo conectado a producto y tags.',
        coverImage: '/uploads/blog/demo-cover.webp',
        blocks: [
          {
            type: 'paragraph',
            data: {
              text: 'Contenido demo del blog para probar el backend público.',
            },
          },
        ],
      },
    },
    create: {
      title: 'El arte demo de la sintonía',
      slug: 'el-arte-demo-de-la-sintonia',
      status: 'published',
      authorId: editor.id,
      content: {
        excerpt: 'Post demo conectado a producto y tags.',
        coverImage: '/uploads/blog/demo-cover.webp',
        blocks: [
          {
            type: 'paragraph',
            data: {
              text: 'Contenido demo del blog para probar el backend público.',
            },
          },
        ],
      },
    },
  });

  await prisma.blogTag.deleteMany({
    where: { blogId: blogPost.id },
  });

  await prisma.blogProduct.deleteMany({
    where: { blogId: blogPost.id },
  });

  await prisma.blogTag.createMany({
    data: [
      { blogId: blogPost.id, tagId: ritualTag.id },
      { blogId: blogPost.id, tagId: bohemioTag.id },
    ],
  });

  await prisma.blogProduct.create({
    data: {
      blogId: blogPost.id,
      productId: product.id,
    },
  });

  const order = await prisma.order.create({
    data: {
      userId: customer.id,
      total: new Prisma.Decimal('195000.00'),
      status: 'pending',
      paymentProvider: 'bold',
      paymentMethod: 'payment_link',
      paymentReference: `AMANTRA-DEMO-${Date.now()}`,
      paymentLink: 'https://checkout.bold.co/demo-link',
      items: {
        create: [
          {
            productId: product.id,
            quantity: 1,
            priceAtPurchase: new Prisma.Decimal('195000.00'),
          },
        ],
      },
    },
  });

  await prisma.newsletterSubscriber.upsert({
    where: { email: 'newsletter@amantra.demo' },
    update: {
      isActive: true,
      source: 'seed-demo',
    },
    create: {
      email: 'newsletter@amantra.demo',
      name: 'Interesado Demo',
      source: 'seed-demo',
      isActive: true,
      metadata: {
        page: 'inicio',
      },
    },
  });

  await prisma.socialShare.create({
    data: {
      productId: product.id,
      adminUserId: admin.id,
      platform: 'whatsapp',
      linkUsed: `https://demo.amantra.local/products/${product.slug}`,
    },
  });

  console.log('Demo seed completed', {
    adminEmail: admin.email,
    editorEmail: editor.email,
    customerEmail: customer.email,
    password: 'secret123',
    productSlug: product.slug,
    blogSlug: blogPost.slug,
    orderId: order.id,
  });
}

main()
  .catch((error) => {
    console.error('Demo seed failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
