<?php
register_shutdown_function(function() {
    $err = error_get_last();
    if ($err) {
        echo "FOUND FATAL ERROR:\n";
        print_r($err);
    }
});
require_once __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
echo "Booted successfully.\n";
