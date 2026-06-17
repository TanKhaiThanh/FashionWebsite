$ErrorActionPreference = "Stop"
$services = "auth-service", "cart-service", "inventory-service", "media-service", "notification-service", "order-service", "payment-service", "promotion-service", "shipping-service"

Write-Host "=============================================" -ForegroundColor Green
Write-Host " GENERATE SWAGGER DOCS CHO 9 SERVICES " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

foreach ($svc in $services) {
    Write-Host "`n>>> Đang xử lý: $svc" -ForegroundColor Yellow
    Push-Location ".\$svc"
    
    # 1. Sửa .env DB_HOST 
    if (Test-Path ".env") {
        $envContent = Get-Content ".env" -Raw
        if ($envContent -match 'DB_HOST=mysql') {
            $envContent = $envContent -replace 'DB_HOST=mysql', 'DB_HOST=127.0.0.1'
            Set-Content -Path ".env" -Value $envContent -Encoding UTF8
            Write-Host " - Da chuyen DB_HOST ve 127.0.0.1"
        }
    }

    # Quét gói 
    php artisan package:discover

    # Viết Annotation
    $ctrl = "app/Http/Controllers/Controller.php"
    if (Test-Path $ctrl) {
        $content = Get-Content $ctrl -Raw
        if ($content -notmatch '@OA\\Info') {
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
            Write-Host " - Da add Annotation @OA\Info"
        }
    }

    # Sinh file cấu trúc
    php artisan l5-swagger:generate
    
    Pop-Location
}

Write-Host "`n>>> HOAN TAT TAT CA!" -ForegroundColor Green
