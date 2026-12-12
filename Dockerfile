
# Base image with native build tools
FROM node:24-bookworm-slim AS base

WORKDIR /app

RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

# Testing stage: includes Jest and other development dependencies
FROM base AS test

RUN npm ci

COPY src ./src
COPY public ./public
COPY tests ./tests

ENV NODE_ENV=test

CMD ["npm", "test"]

# Production dependencies
FROM base AS production-deps

RUN npm ci --omit=dev

# Final production image without build tools
FROM node:24-bookworm-slim AS production

WORKDIR /app

RUN mkdir -p /app/data

COPY package*.json ./
COPY --from=production-deps /app/node_modules ./node_modules
COPY src ./src
COPY public ./public

EXPOSE 3000

ENV NODE_ENV=production

CMD ["npm", "start"]
