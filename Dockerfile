FROM node:22-alpine
RUN npm i -g pnpm@10
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile && pnpm -r build
WORKDIR /app/apps/api
CMD ["sh", "-c", "pnpm exec tsx src/db/migrate.ts && node dist/server.js"]
