<?php

use App\Http\Controllers\OrderController;
use App\Http\Controllers\ReturnRequestController;
use Illuminate\Support\Facades\Route;

// Public / Tùy chọn xem riêng
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{id}', [OrderController::class, 'show']);

Route::get('/return-requests', [ReturnRequestController::class, 'index']);
Route::post('/return-requests', [ReturnRequestController::class, 'store']);
Route::get('/return-requests/{id}', [ReturnRequestController::class, 'show']);

// Protected Orders
Route::middleware(['role:admin,staff,customer'])->group(function () {
    Route::get('/orders', [OrderController::class, 'index']);
});

Route::middleware(['role:admin,staff'])->group(function () {
    Route::patch('/return-requests/{id}/status', [ReturnRequestController::class, 'updateStatus']);
});

Route::middleware(['role:admin,staff,shipper'])->group(function () {
    Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);
});
