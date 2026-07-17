Write-Host "Starting vendor reinstall for 11 microservices..." -ForegroundColor Green

$services = Get-ChildItem -Directory -Path .\backend

foreach ($service in $services) {
    Write-Host "-------------------------------------------"
    Write-Host "Processing service: $($service.Name)" -ForegroundColor Cyan
    
    Set-Location $service.FullName
    
    if (Test-Path "vendor") {
        Write-Host "Removing old vendor..." -ForegroundColor Yellow
        Remove-Item -Recurse -Force vendor -ErrorAction SilentlyContinue
    }
    
    if (Test-Path "composer.lock") {
        Write-Host "Removing composer.lock..." -ForegroundColor Yellow
        Remove-Item -Force composer.lock -ErrorAction SilentlyContinue
    }

    Write-Host "Running composer install..." -ForegroundColor Blue
    composer install --no-scripts --no-interaction
    
    Write-Host "Done service: $($service.Name)" -ForegroundColor Green
    Set-Location ..\..
}

Write-Host "==========================================="
Write-Host "Finished all microservices!" -ForegroundColor Green
Write-Host "==========================================="
