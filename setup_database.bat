@echo off
echo [ASMAW] Bat dau cai dat thu vien va khoi tao Database...

set services=catalog-service auth-service inventory-service order-service payment-service cart-service promotion-service shipping-service notification-service media-service api-gateway

for %%s in (%services%) do (
    echo.
    echo ============================================
    echo [%%s] Dang thiet lap...
    echo ============================================

    echo [%%s] Dang tao thu muc cache...
    docker-compose exec %%s mkdir -p /var/www/bootstrap/cache
    docker-compose exec %%s mkdir -p /var/www/storage/framework/sessions
    docker-compose exec %%s mkdir -p /var/www/storage/framework/views
    docker-compose exec %%s mkdir -p /var/www/storage/framework/cache
    docker-compose exec %%s mkdir -p /var/www/storage/logs
    docker-compose exec %%s chmod -R 777 /var/www/bootstrap/cache
    docker-compose exec %%s chmod -R 777 /var/www/storage

    echo [%%s] Tat chan bao mat Composer...
    docker-compose exec %%s composer config policy.advisories.block false

    echo [%%s] Dang cai file composer.json (tu template neu co)...
    copy "backend\composer.json.template" "backend\%%s\composer.json" /Y

    echo [%%s] Dang cai dat Composer...
    docker-compose exec %%s composer install --no-interaction --no-scripts
    
    echo [%%s] Cai dat L5-Swagger...
    docker-compose exec %%s composer require darkaonline/l5-swagger

    echo [%%s] Dang tao Key...
    docker-compose exec %%s php artisan key:generate

    echo [%%s] Dang chay Migration...
    docker-compose exec %%s php artisan migrate --force

    echo [%%s] Publish config Swagger...
    docker-compose exec %%s php artisan vendor:publish --provider "L5Swagger\L5SwaggerServiceProvider"

    echo [%%s] Dang tao Swagger docs...
    docker-compose exec %%s php artisan l5-swagger:generate

    echo [%%s] === HOAN TAT ===
)

echo.
echo ============================================
echo [ASMAW] TAT CA CAC SERVICE DA SAN SANG!
echo ============================================
echo.
echo De ap dung thay doi Web Server, ban hay chay:
echo    docker-compose up -d --build
echo.
echo Sau do, vao Swagger UI cua cac service tai:
echo   Catalog:      http://localhost:8001/api/documentation
echo   Auth:         http://localhost:8002/api/documentation
echo   Inventory:    http://localhost:8003/api/documentation
echo   ... (tuong tu cho cac service khac)
echo.
pause
