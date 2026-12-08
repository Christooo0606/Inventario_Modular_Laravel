FROM php:8.4-apache-trixie

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_LOCALE=es \
    APP_FALLBACK_LOCALE=es \
    CACHE_STORE=file \
    SESSION_DRIVER=file \
    SESSION_SECURE_COOKIE=true \
    HASH_DRIVER=argon2id \
    TERMINALES_DATA=/data \
    PORT=8080

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates imagemagick tesseract-ocr-eng zxing-cpp-tools supervisor \
       libicu-dev libzip-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev libwebp-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j2 gd intl zip pcntl \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader
COPY . .
COPY docker/php.ini /usr/local/etc/php/conf.d/80-inventario.ini
COPY docker/site.conf /etc/apache2/sites-available/000-default.conf
RUN composer dump-autoload --no-dev --optimize \
    && chown -R www-data:www-data storage bootstrap/cache \
    && install -d -o www-data -g www-data -m 0750 /data

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s \
    CMD ["php","-r","exit(@file_get_contents('http://127.0.0.1:'.getenv('PORT').'/healthz') === false ? 1 : 0);"]
CMD ["/bin/sh", "/var/www/html/docker/start.sh"]
