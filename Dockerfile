FROM node:24.23.0-bookworm-slim AS dependencies
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS builder
COPY . .
RUN npm run build

FROM node:24.23.0-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 DATA_DIR=/data
RUN groupadd --system --gid 1001 portfolio \
    && useradd --system --uid 1001 --gid portfolio portfolio \
    && mkdir -p /data /app/.next/cache \
    && chown -R portfolio:portfolio /data /app/.next
COPY --from=builder --chown=portfolio:portfolio /app/.next/standalone ./
COPY --from=builder --chown=portfolio:portfolio /app/.next/static ./.next/static
COPY --from=builder --chown=portfolio:portfolio /app/public ./public
COPY --from=builder --chown=portfolio:portfolio /app/db ./db
USER portfolio
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
