# Amantra Backend API

## Setup rápido

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed:admin
npm run dev
```

Demo opcional:

```bash
npm run seed:demo
```

## Variables mínimas

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_ISSUER`
- `JWT_AUDIENCE`
- `UPLOAD_DIR`
- `MAX_UPLOAD_SIZE_MB`
- `BOLD_SECRET_KEY`
- `BOLD_IDENTITY_KEY`
- `BOLD_WEBHOOK_SECRET`

## Health

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/ready
```

## Auth

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@amantra.demo\",\"password\":\"secret123\"}"
```

### Perfil

```bash
curl http://localhost:4000/api/auth/me ^
  -H "Authorization: Bearer TU_TOKEN"
```

## Media

```bash
curl -X POST http://localhost:4000/api/media/images ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -F "folder=products" ^
  -F "images=@C:\ruta\foto1.jpg"
```

## Tags

```bash
curl "http://localhost:4000/api/tags?query=joy&limit=10" ^
  -H "Authorization: Bearer TU_TOKEN"
```

```bash
curl -X POST http://localhost:4000/api/tags/bulk-upsert ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"tags\":[\"joyas\",\"ritual\",\"bohemio\"]}"
```

## Productos admin

```bash
curl -X POST http://localhost:4000/api/products ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Anillo Amatista\",\"description\":\"Joya artesanal\",\"price\":195000,\"stock\":8,\"status\":\"published\",\"images\":[{\"url\":\"/uploads/products/anillo-1.webp\",\"isPrimary\":true,\"orderIndex\":0}],\"tags\":[\"joyas\",\"amatista\"]}"
```

## Blog admin

```bash
curl -X POST http://localhost:4000/api/blog-posts ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"El arte de la sintonía\",\"status\":\"published\",\"content\":{\"excerpt\":\"Guía editorial\",\"coverImage\":\"/uploads/blog/portada.webp\",\"blocks\":[{\"type\":\"paragraph\",\"data\":{\"text\":\"Contenido JSON\"}}]},\"tags\":[\"ritual\"],\"relatedProductIds\":[1]}"
```

## Órdenes

```bash
curl -X POST http://localhost:4000/api/orders ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"paymentMethod\":\"bold_link\",\"items\":[{\"productId\":1,\"quantity\":1}]}"
```

## Bold

```bash
curl -X POST http://localhost:4000/api/payments/bold/link ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"orderId\":1,\"description\":\"Pago pedido Amantra #1\"}"
```

```bash
curl -X POST http://localhost:4000/api/payments/bold/webhook ^
  -H "Content-Type: application/json" ^
  -H "x-bold-signature: TU_FIRMA" ^
  -d "{\"event\":\"payment.approved\",\"event_id\":\"evt_123\",\"data\":{\"reference\":\"AMANTRA-1-1234567890\",\"transaction_id\":\"trx_001\"}}"
```

## Público

### Productos

```bash
curl "http://localhost:4000/api/public/products?query=anillo&tags=joyas,ritual&limit=8"
curl "http://localhost:4000/api/public/products/anillo-demo-amatista"
```

### Blog

```bash
curl "http://localhost:4000/api/public/blog-posts?tags=ritual&limit=6"
curl "http://localhost:4000/api/public/blog-posts/el-arte-demo-de-la-sintonia"
```

## Newsletter

```bash
curl -X POST http://localhost:4000/api/newsletter/subscribe ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"cliente@correo.com\",\"name\":\"Cliente Demo\",\"source\":\"homepage\"}"
```

```bash
curl "http://localhost:4000/api/newsletter?active=true" ^
  -H "Authorization: Bearer TU_TOKEN"
```

## Social shares

```bash
curl -X POST http://localhost:4000/api/social-shares ^
  -H "Authorization: Bearer TU_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"productId\":1,\"platform\":\"whatsapp\",\"linkUsed\":\"https://demo.amantra.local/products/anillo-demo-amatista\"}"
```

```bash
curl "http://localhost:4000/api/social-shares?productId=1" ^
  -H "Authorization: Bearer TU_TOKEN"
```

## Notas

- El contenido del blog se guarda como `JSON`, no HTML.
- El webhook de Bold usa `rawBody` para validar firma.
- La base está modelada para MariaDB 10.6+ con `utf8mb4_unicode_ci`.
