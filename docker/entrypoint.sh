#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Update Apache listening port to match Render's $PORT
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Remove stale Vite hot file if any
rm -f public/hot

# Create storage symlink
php artisan storage:link || true

# Cache config/routes/views & run migrations
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force || true

exec apache2-foreground
