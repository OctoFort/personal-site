# ---- build: render the static pages from content/ ----
FROM node:22-alpine AS build
WORKDIR /app
COPY build ./build
COPY content ./content
COPY src ./src
ARG SITE_URL=""
ENV SITE_URL=${SITE_URL}
RUN node build/build.mjs

# ---- run: Apache + PHP (same stack as InfinityFree, so .htaccess behaves the same) ----
FROM php:8.3-apache
RUN a2enmod headers rewrite \
 && mkdir -p /var/lib/site-data \
 && chown www-data:www-data /var/lib/site-data
COPY docker/apache-site.conf /etc/apache2/conf-enabled/site.conf
COPY --from=build --chown=root:root /app/dist/ /var/www/html/
# Rate-limit files live outside the web root in the container.
ENV REVEAL_DATA_DIR=/var/lib/site-data
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD php -r 'exit(@file_get_contents("http://127.0.0.1/") === false ? 1 : 0);'
