<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin Routes
    Route::get('/users', [AuthController::class, 'getUsers']);
    Route::put('/users/{id}/role', [AuthController::class, 'updateRole']);
    Route::put('/users/{id}/status', [AuthController::class, 'updateStatus']);
});
