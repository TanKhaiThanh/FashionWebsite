<?php

use App\Http\Controllers\InventoryController;
use Illuminate\Support\Facades\Route;

Route::get('/inventory/check', [InventoryController::class, 'checkStock']);
Route::post('/inventory/reserve', [InventoryController::class, 'reserve']);
Route::post('/inventory/confirm', [InventoryController::class, 'confirmReservation']);
Route::post('/inventory/release', [InventoryController::class, 'releaseReservation']);

// Protected Transactions API (Admin)
Route::middleware(['role:admin'])->group(function () {
    Route::post('/inventory/transactions', [InventoryController::class, 'restock']);
});
