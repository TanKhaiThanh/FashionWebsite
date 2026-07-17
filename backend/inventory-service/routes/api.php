<?php

use App\Http\Controllers\InventoryController;
use Illuminate\Support\Facades\Route;

Route::get('/check', [InventoryController::class, 'checkStock']);
Route::post('/check-batch', [InventoryController::class, 'checkStockBatch']);
Route::post('/reserve', [InventoryController::class, 'reserve']);
Route::post('/confirm', [InventoryController::class, 'confirmReservation']);
Route::post('/release', [InventoryController::class, 'releaseReservation']);

// Protected Transactions API (Admin)
Route::middleware(['role:admin'])->group(function () {
    Route::post('/transactions', [InventoryController::class, 'restock']);
    Route::post('/manual', [InventoryController::class, 'manualTransaction']);
    Route::get('/transactions', [InventoryController::class, 'getTransactions']);
    Route::get('/low-stock', [InventoryController::class, 'getLowStock']);
});
