# Build stage
FROM node:24-alpine AS builder

# Use alpine-based image and install only necessary dependencies
RUN apk add --no-cache openssl \
  && npm install -g pnpm@12

WORKDIR /app

# Copy only necessary files for dependency installation
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma/

RUN pnpm install --frozen-lockfile \
  && pnpm prisma:generate

# Copy source files and build
COPY . .
RUN pnpm run build

# Production stage
FROM node:24-alpine

LABEL maintainer="FAIR Data Innovations Hub <contact@fairdataihub.org>" \
  description="A better log watcher!"

RUN apk add --no-cache openssl

WORKDIR /app

# The Nuxt server output bundles the generated Prisma client
COPY --from=builder /app/.output ./

EXPOSE 3000

CMD [ "node", "/app/server/index.mjs" ]
