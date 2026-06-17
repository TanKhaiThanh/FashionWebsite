<?php

use App\Http\Controllers\PaymentController;
use Illuminate\Support\Facades\Route;

Route::post('/payments/initialize', [PaymentController::class, 'initializePayment']);
Route::post('/payments/callback', [PaymentController::class, 'handleCallback']);

// Protected Refund
Route::middleware(['role:admin'])->group(function () {
    Route::post('/payments/refund', [PaymentController::class, 'refund']);
});
