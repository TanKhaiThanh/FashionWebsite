@echo off
echo [ASMAW] Bat dau khoi tao cac service Laravel...

set services=catalog-service inventory-service order-service payment-service cart-service promotion-service shipping-service auth-service api-gateway notification-service media-service

for %%s in (%services%) do (
    echo Khởi tạo %%s...
    if not exist backend\%%s\.env copy backend\.env.template backend\%%s\.env
)

echo [ASMAW] Dang khoi dong Docker Compose...
docker-compose up -d --build

echo [ASMAW] Hoan tat! Ban co the kiem tra bang lenh: docker ps
pause
