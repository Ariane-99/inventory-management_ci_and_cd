
FROM node:24-bookworm-slim

WORKDIR /app
RUN mkdir -p /app/data
# Install tools needed to compile better-sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application files
COPY src ./src
COPY public ./public

EXPOSE 3000

ENV NODE_ENV=production

CMD ["npm", "start"]
