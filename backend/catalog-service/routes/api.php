<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductVariantController;
use Illuminate\Support\Facades\Route;

Route::get('categories/{id}/products', [CategoryController::class, 'getProducts']);

// Public Read Routes
Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
Route::apiResource('products', ProductController::class)->only(['index', 'show']);
Route::apiResource('product-variants', ProductVariantController::class)->only(['index', 'show']);

// Protected Write Routes (Admin, Staff)
Route::middleware(['role:admin,staff'])->group(function () {
    Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::apiResource('product-variants', ProductVariantController::class)->except(['index', 'show']);
});
