FROM php:8.4-cli
ARG API_ORIGIN
ARG API_PORT
ARG WEB_ORIGIN
ARG E2E_ORIGIN
ENV API_ORIGIN=${API_ORIGIN} API_PORT=${API_PORT} WEB_ORIGIN=${WEB_ORIGIN} E2E_ORIGIN=${E2E_ORIGIN}
RUN apt-get update && apt-get install -y --no-install-recommends unzip git libzip-dev \
    && docker-php-ext-install zip bcmath \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-scripts --prefer-dist
COPY . .
RUN cp -n .env.example .env && php artisan key:generate --force \
    && touch database/database.sqlite && php artisan migrate --force && php artisan db:seed --force
EXPOSE ${API_PORT}
CMD ["sh", "-c", "php -S 0.0.0.0:$API_PORT -t public public/index.php"]
