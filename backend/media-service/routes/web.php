<?php

use Illuminate\Support\Facades\Route;

Route::get('/storage/media/{filename}', function ($filename) {
    $path = storage_path('app/public/media/' . $filename);
    if (!file_exists($path)) {
        abort(404);
    }
    return response()->file($path);
})->where('filename', '.*');
