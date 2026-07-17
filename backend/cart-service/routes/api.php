<?php

use App\Http\Controllers\CartController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CartController::class, 'show']);
Route::post('/items', [CartController::class, 'addItem']);
Route::put('/items/{id}', [CartController::class, 'updateItem']);
Route::delete('/items/{id}', [CartController::class, 'removeItem']);
