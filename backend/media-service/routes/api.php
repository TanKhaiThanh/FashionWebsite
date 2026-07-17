<?php

use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

Route::post('/upload', [MediaController::class, 'upload']);
