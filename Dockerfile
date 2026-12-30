# Build stage
FROM node:24-alpine AS builder

# Use alpine-based image and install only necessary dependencies
RUN apk add --no-cache openssl \
  && npm install -g pnpm@12

WORKDIR /app

# Only needed for prisma build
ARG DATABASE_URL

# Copy only necessary files for dependency installation
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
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

# Copy only the necessary files from builder stage
COPY --from=builder /app/.output ./
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

EXPOSE 3000

CMD [ "node", "/app/server/index.mjs" ]
