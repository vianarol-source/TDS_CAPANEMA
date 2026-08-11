# Etapa 1: compila o frontend (React + Vite)
FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: prepara o servidor (Express + SQLite)
FROM node:22-bookworm-slim AS runtime
WORKDIR /app

# better-sqlite3 precisa compilar um módulo nativo
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm ci --omit=dev

COPY server ./server
COPY --from=frontend /app/dist ./dist

ENV NODE_ENV=production
ENV PORT=3001
ENV DB_PATH=/app/dados/sitio.db

EXPOSE 3001
CMD ["node", "server/index.js"]
