FROM php:8.4-cli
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
EXPOSE 8000
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
