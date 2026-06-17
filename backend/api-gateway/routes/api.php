<?php

use App\Http\Controllers\GatewayController;
use Illuminate\Support\Facades\Route;

// Unified Swagger UI Route
Route::get('/docs', function () {
    return view('swagger-unified');
});

// Swagger JSON Proxy (Must be placed before wildcard)
Route::get('/docs/{service}/api-docs.json', [GatewayController::class, 'swaggerDocs']);

// Forward any requests like /api/{service}/{path}
Route::any('/{service}/{path?}', [GatewayController::class, 'forward'])->where('path', '.*');
