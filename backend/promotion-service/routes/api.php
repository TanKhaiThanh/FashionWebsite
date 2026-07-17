<?php

use App\Http\Controllers\CouponController;
use App\Http\Controllers\PointController;
use Illuminate\Support\Facades\Route;

Route::get('/coupons', [CouponController::class, 'index']);

// Protected Promotion (Admin)
Route::middleware(['role:admin'])->group(function () {
    Route::post('/coupons', [CouponController::class, 'store']);
    Route::put('/coupons/{id}', [CouponController::class, 'update']);
    Route::delete('/coupons/{id}', [CouponController::class, 'destroy']);
});
Route::post('/coupons/validate', [CouponController::class, 'validateCoupon']);

Route::get('/points/{userId}', [PointController::class, 'getBalance']);
Route::post('/points/earn', [PointController::class, 'earn']);
Route::post('/points/redeem', [PointController::class, 'redeem']);
Route::get('/points/{userId}/history', [PointController::class, 'history']);
