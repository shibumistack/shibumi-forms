FROM oven/bun:1.4.0-alpine

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --ignore-scripts

COPY docs ./docs
COPY migrations ./migrations
COPY public ./public
COPY scripts ./scripts
COPY src ./src

RUN mkdir -p /data && chown bun:bun /data

ENV NODE_ENV=production \
    PORT=9001 \
    DATABASE_PATH=/data/shibumi-forms.sqlite

USER bun
EXPOSE 9001

CMD ["bun", "run", "src/index.ts"]
