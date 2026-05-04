# Amantra Backend Deploy Checklist

## Requisitos del servidor

- Node.js 20 o superior
- MariaDB 10.6+
- acceso a variables de entorno
- almacenamiento persistente para `UPLOAD_DIR`
- HTTPS en producción

## Variables mínimas

```env
DATABASE_URL="mysql://user:pass@host:3306/ecommerce"
NODE_ENV="production"
PORT=4000
TRUST_PROXY=true
JWT_SECRET="super-secret-key"
JWT_EXPIRES_IN="7d"
JWT_ISSUER="amantra-backend"
JWT_AUDIENCE="amantra-admin"
CORS_ORIGINS="https://tudominio.com,https://admin.tudominio.com"
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=120
UPLOAD_DIR="./storage/uploads"
MAX_UPLOAD_SIZE_MB=5
BOLD_SECRET_KEY="..."
BOLD_IDENTITY_KEY="..."
BOLD_WEBHOOK_SECRET="..."
BOLD_RETURN_URL="https://api.tudominio.com/api/payments/bold/return"
BOLD_WEBHOOK_URL="https://api.tudominio.com/api/payments/bold/webhook"
```

## Pasos

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed:admin
npm run start
```

Demo opcional:

```bash
npm run seed:demo
```

## Recomendaciones

- usar PM2, systemd o el process manager del hosting
- apuntar `UPLOAD_DIR` a un disco persistente
- no exponer `.env`
- permitir únicamente los orígenes de frontend reales en `CORS_ORIGINS`
- activar `TRUST_PROXY=true` si el backend está detrás de Nginx, Traefik, Cloudflare o un balanceador

## Healthchecks

- `GET /api/health`
- `GET /api/ready`

## Endpoints sensibles

- `POST /api/payments/bold/webhook`
- `POST /api/media/images`
- `POST /api/newsletter/subscribe`

## Observaciones

- El rate limiter actual es en memoria y sirve bien para una instancia única.
- Si luego escalas a múltiples instancias, conviene moverlo a Redis.
- El webhook de Bold valida firma usando `rawBody`, así que no debes poner proxies que reescriban el cuerpo.
