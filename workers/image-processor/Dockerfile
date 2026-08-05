FROM node:25-alpine AS builder

RUN apk add --no-cache python3 make g++

WORKDIR /app
COPY package*.json ./
COPY packages/ packages/
COPY workers/ workers/

RUN npm install
# Generate Prisma client so worker can resolve @prisma/client types
RUN npx prisma generate --schema=packages/db/prisma/schema.prisma
# Build the worker TypeScript
RUN npm run build --workspace=workers/image-processor

FROM node:25-alpine

WORKDIR /app
COPY --from=builder /app/workers/image-processor/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages

ENV NODE_ENV=production
CMD ["node", "dist/index.js"]
