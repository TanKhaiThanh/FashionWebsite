$ErrorActionPreference = "Stop"
$services = "catalog-service", "auth-service", "cart-service", "inventory-service", "media-service", "order-service", "payment-service", "promotion-service", "shipping-service"

Write-Host "=============================================" -ForegroundColor Green
Write-Host " THEM DUMMY ENDPOINT CHO 9 SERVICES " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

foreach ($svc in $services) {
    Write-Host "`n>>> Đang xử lý: $svc" -ForegroundColor Yellow
    Push-Location ".\$svc"
    $ctrl = "app/Http/Controllers/Controller.php"
    if (Test-Path $ctrl) {
        $content = Get-Content $ctrl -Raw
        if ($content -notmatch 'public function dummy') {
            $dummy = @"
    /**
     * @OA\Get(
     *     path="/api/$svc/dummy",
     *     summary="Dummy Endpoint for $svc",
     *     @OA\Response(response=200, description="OK")
     * )
     */
    public function dummy() {}
}
"@
            $content = $content -replace '}\s*$', $dummy
            Set-Content -Path $ctrl -Value $content -Encoding UTF8
            Write-Host " - Da them Dummy Endpoint vao Controller.php"
        }
        else {
            Write-Host " - Dummy Endpoint da ton tai."
        }
    }

    # Sinh file cấu trúc
    php artisan l5-swagger:generate
    Pop-Location
}
Write-Host "`n>>> HOAN TAT!" -ForegroundColor Green
