$ErrorActionPreference = "Stop"

$services = "auth-service", "cart-service", "inventory-service", "media-service", "notification-service", "order-service", "payment-service", "promotion-service", "shipping-service"

Write-Host "=============================================" -ForegroundColor Green
Write-Host " BAT DAU CAI DAT SWAGGER CHO CAC MICROSERVICES " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

foreach ($svc in $services) {
    Write-Host "`n-------------------------------------" -ForegroundColor Cyan
    Write-Host ">>> Dang xu ly: $svc" -ForegroundColor Yellow
    
    # Di chuyển bằng đường dẫn tương đối để tránh lỗi font chữ tiếng Việt
    Push-Location ".\$svc"
    
    # 1. Sửa .env DB_HOST 
    if (Test-Path ".env") {
        $envContent = Get-Content ".env" -Raw
        if ($envContent -match 'DB_HOST=mysql') {
            Write-Host " - Cap nhat DB_HOST trong .env..."
            $envContent = $envContent -replace 'DB_HOST=mysql', 'DB_HOST=127.0.0.1'
            Set-Content -Path ".env" -Value $envContent -Encoding UTF8
        }
    }

    # 2. Cài đặt thư viện l5-swagger
    Write-Host " - Goi composer install..."
    composer require darkaonline/l5-swagger:^8.6 --no-interaction
    
    # 3. Quét gói 
    php artisan package:discover

    # 4. Viết Annotation
    $ctrl = "app/Http/Controllers/Controller.php"
    if (Test-Path $ctrl) {
        $content = Get-Content $ctrl -Raw
        if ($content -notmatch '@OA\\Info') {
            Write-Host " - Tao Annotation mau vao Controller.php"
            $oa = @"
/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="API Docs for $svc",
 *      description="Tai lieu API cua $svc"
 * )
 */
abstract class 
"@
            $content = $content -replace "abstract class\s+", $oa
            Set-Content -Path $ctrl -Value $content -Encoding UTF8
        }
    }

    # 5. Sinh file cấu trúc
    Write-Host " - Sinh file tai lieu..."
    php artisan l5-swagger:generate
    
    Write-Host ">>> Xong $svc !" -ForegroundColor Green
    Pop-Location
}

Write-Host "`n=============================================" -ForegroundColor Green
Write-Host " HOAN TẤT CHO CAC SERVICE CON ! " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
