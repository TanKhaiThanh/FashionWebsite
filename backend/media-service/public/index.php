<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Simple bootstrap for demo if no vendor exists yet
if (file_exists(__DIR__ . '/../vendor/autoload.php')) {
    require __DIR__ . '/../vendor/autoload.php';
    $app = require_once __DIR__ . '/../bootstrap/app.php';
    $kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
    $response = $kernel->handle(
        $request = Illuminate\Http\Request::capture()
    );
    $response->send();
    $kernel->terminate($request, $response);
} else {
    echo "Service is being initialized. Please run composer install.";
}
