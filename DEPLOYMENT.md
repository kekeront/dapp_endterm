# 🚀 Руководство по развёртыванию NFT Certificate DApp

## Развёртывание на Vercel

### Шаг 1: Подготовка репозитория

1. Инициализируйте git (если ещё не сделано):
```bash
git init
git add .
git commit -m "Initial commit"
```

2. Создайте репозиторий на GitHub и запушьте код:
```bash
git remote add origin https://github.com/yourusername/nft-certificate-dapp.git
git branch -M main
git push -u origin main
```

### Шаг 2: Развёртывание на Vercel

1. Зайдите на [vercel.com](https://vercel.com)
2. Нажмите **"New Project"**
3. Импортируйте ваш GitHub репозиторий
4. Настройте Environment Variables:
   - Перейдите в **Settings → Environment Variables**
   - Добавьте переменную:
     - **Name**: `PINATA_JWT`
     - **Value**: ваш JWT токен от Pinata
     - **Environment**: Production, Preview, Development
5. Нажмите **"Deploy"**

### Шаг 3: Проверка

После развёртывания проверьте:
- Приложение открывается
- MetaMask подключается
- Минтинг работает
- Метаданные загружаются на Pinata

## Развёртывание на других платформах

### Netlify

1. Установите Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Соберите проект:
```bash
pnpm build
```

3. Разверните:
```bash
netlify deploy --prod
```

4. Добавьте environment variables в Netlify Dashboard

### Self-Hosted (PM2)

1. Установите PM2:
```bash
npm install -g pm2
```

2. Соберите проект:
```bash
pnpm build
```

3. Создайте `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: 'nft-certificate-dapp',
    script: 'node_modules/next/dist/bin/next',
    args: 'start -p 3000',
    env: {
      NODE_ENV: 'production',
      PINATA_JWT: 'your_jwt_token_here'
    }
  }]
}
```

4. Запустите:
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Docker

### Создайте Dockerfile:

```dockerfile
FROM node:20-alpine AS base

# Dependencies
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN corepack enable pnpm && pnpm build

# Runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000

CMD ["node", "server.js"]
```

### Создайте docker-compose.yml:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PINATA_JWT=${PINATA_JWT}
    restart: unless-stopped
```

### Запустите:

```bash
docker-compose up -d
```

## Настройка домена

### На Vercel

1. Перейдите в **Settings → Domains**
2. Добавьте ваш домен
3. Настройте DNS записи у регистратора:
   - Тип: `A` или `CNAME`
   - Значение: предоставленное Vercel

### С Cloudflare

1. Добавьте домен в Cloudflare
2. Настройте DNS записи
3. Включите SSL/TLS (Full)
4. Опционально: включите Page Rules для кеширования

## Environment Variables для Production

Убедитесь, что настроены:

```env
# Обязательные
PINATA_JWT=your_production_jwt_token

# Опциональные
PINATA_GATEWAY=your-custom-gateway.mypinata.cloud
NEXT_PUBLIC_CONTRACT_ADDRESS=0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59
NEXT_PUBLIC_CHAIN_ID=11155111
```

## Безопасность

### Важно:

- ❌ **НИКОГДА** не комитьте `.env.local` в git
- ✅ Используйте environment variables на платформе развёртывания
- ✅ Ротируйте API ключи регулярно
- ✅ Используйте HTTPS в production
- ✅ Настройте CORS если нужно

### CORS для API

Если нужно ограничить доступ к API:

```typescript
// app/api/upload-metadata/route.ts
export async function POST(request: NextRequest) {
  // Проверка origin
  const origin = request.headers.get('origin');
  const allowedOrigins = ['https://yourdomain.com'];
  
  if (!allowedOrigins.includes(origin || '')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // ... остальной код
}
```

## Мониторинг

### Vercel Analytics

Добавьте в `app/layout.tsx`:

```tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### Error Tracking (Sentry)

1. Установите:
```bash
pnpm add @sentry/nextjs
```

2. Настройте `sentry.client.config.ts` и `sentry.server.config.ts`

## Performance Optimization

### 1. Image Optimization

Если добавляете изображения, используйте `next/image`:
```tsx
import Image from 'next/image';
```

### 2. Caching

Настройте кеширование в `next.config.ts`:
```typescript
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=300' }
        ]
      }
    ];
  }
};
```

### 3. Bundle Analysis

```bash
pnpm add -D @next/bundle-analyzer
```

## Backup Strategy

1. **Code**: храните в Git
2. **Environment Variables**: документируйте в безопасном месте
3. **Pinata Files**: файлы на IPFS хранятся вечно, но храните backup JWT ключей
4. **Smart Contract**: код контракта должен быть верифицирован на Etherscan

## Обновления

### Rolling Updates

```bash
# Pull latest changes
git pull origin main

# Install dependencies
pnpm install

# Build
pnpm build

# Restart (PM2)
pm2 restart nft-certificate-dapp

# Or (Docker)
docker-compose up -d --build
```

## Troubleshooting Production

### Проверка логов на Vercel

1. Перейдите в Dashboard → Your Project → Deployments
2. Выберите deployment → Function Logs
3. Проверьте ошибки

### Проверка IPFS доступности

Если файлы недоступны:
1. Проверьте баланс на Pinata
2. Убедитесь, что файлы не unpinned
3. Попробуйте разные gateways

### Проблемы с MetaMask

- Убедитесь, что используется HTTPS в production
- Проверьте, что chainId правильный
- Тестируйте на разных браузерах

## Масштабирование

### Rate Limiting

Добавьте rate limiting для API:

```bash
pnpm add @upstash/ratelimit @upstash/redis
```

### CDN

- Vercel автоматически использует Edge Network
- Для self-hosted: используйте Cloudflare

### Database (опционально)

Если нужно кешировать метаданные:
- PostgreSQL (Vercel Postgres)
- Redis (Upstash Redis)
- MongoDB Atlas

---

После развёртывания не забудьте:
- ✅ Протестировать все функции
- ✅ Проверить на мобильных устройствах
- ✅ Настроить мониторинг
- ✅ Документировать процесс
