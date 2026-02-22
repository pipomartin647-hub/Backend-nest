# ─────────────────────────────────────────────────────────────────────────────
#  STAGE 1 — Instalar dependencias
# ─────────────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS deps
RUN corepack enable pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma

RUN pnpm install --frozen-lockfile

# ─────────────────────────────────────────────────────────────────────────────
#  STAGE 2 — Build
# ─────────────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS builder
RUN corepack enable pnpm

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Genera el Prisma Client a partir del schema
RUN node_modules/.bin/prisma generate --schema=./prisma/schema.prisma

# Compila TypeScript → dist/
RUN pnpm build

# ─────────────────────────────────────────────────────────────────────────────
#  STAGE 3 — Producción (imagen mínima)
# ─────────────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Solo lo necesario para correr la app
COPY --from=builder /app/dist        ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma      ./prisma
COPY package.json ./

EXPOSE 3001

# 1. Aplica migraciones pendientes (seguro en producción, no destruye datos)
# 2. Arranca la app compilada
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy --schema=./prisma/schema.prisma && node dist/main"]
