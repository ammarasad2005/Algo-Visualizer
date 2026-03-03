# ─── Stage 1: Build Frontend ─────────────────────────────────────────────────
FROM node:20-alpine AS client-builder
WORKDIR /app
COPY package.json package-lock.json* ./
COPY shared/ ./shared/
COPY client/package.json ./client/
RUN npm install --workspace=client
COPY client/ ./client/
RUN npm run build --workspace=client

# ─── Stage 2: Build Backend ──────────────────────────────────────────────────
FROM node:20-alpine AS server-builder
WORKDIR /app
COPY package.json package-lock.json* ./
COPY shared/ ./shared/
COPY server/package.json ./server/
RUN npm install --workspace=server
COPY server/ ./server/
RUN npm run build --workspace=server

# ─── Stage 3: Production Image ───────────────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app

# Copy server build
COPY --from=server-builder /app/server/dist ./server/dist
COPY --from=server-builder /app/server/package.json ./server/package.json
COPY --from=server-builder /app/node_modules ./node_modules

# Copy client build to be served by Express
COPY --from=client-builder /app/client/dist ./client/dist

# Create data directory for SQLite
RUN mkdir -p /app/data

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/app/data/evosearch.db

CMD ["node", "server/dist/index.js"]
