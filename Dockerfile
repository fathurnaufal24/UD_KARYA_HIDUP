FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS api-build
COPY backend/package*.json ./
RUN npm ci
COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build && npm prune --omit=dev

FROM base AS api
ENV NODE_ENV=production
COPY --from=api-build /app/package.json ./
COPY --from=api-build /app/node_modules ./node_modules
COPY --from=api-build /app/dist ./dist
RUN mkdir data uploads && chown node:node data uploads
USER node
CMD ["node", "dist/server.js"]

FROM base AS web-build
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/tsconfig.json frontend/next.config.ts frontend/postcss.config.mjs ./
COPY frontend/app ./app
COPY frontend/lib ./lib
COPY frontend/public ./public
ARG NEXT_PUBLIC_SITE_URL
ENV BACKEND_URL=http://backend:4000 NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
RUN npm run build

FROM base AS web
ENV NODE_ENV=production BACKEND_URL=http://backend:4000
COPY --from=web-build /app/package.json /app/next.config.ts /app/tsconfig.json ./
COPY --from=web-build /app/node_modules ./node_modules
COPY --from=web-build /app/public ./public
COPY --from=web-build --chown=node:node /app/.next ./.next
USER node
CMD ["node", "node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0"]
