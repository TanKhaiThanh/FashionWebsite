<?php

use App\Http\Controllers\ShippingController;
use Illuminate\Support\Facades\Route;

Route::post('/shipping', [ShippingController::class, 'store']);
Route::get('/shipping/order/{orderId}', [ShippingController::class, 'show']);
Route::patch('/shipping/{id}/status', [ShippingController::class, 'updateStatus']);
