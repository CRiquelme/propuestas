FROM node:24-slim
ARG WEB_PORT
ARG API_ORIGIN
ARG API_INTERNAL_ORIGIN
ENV WEB_PORT=${WEB_PORT} API_ORIGIN=${API_ORIGIN} API_INTERNAL_ORIGIN=${API_INTERNAL_ORIGIN}
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
EXPOSE ${WEB_PORT}
CMD ["sh", "-c", "pnpm dev --hostname 0.0.0.0 --port=$WEB_PORT"]
