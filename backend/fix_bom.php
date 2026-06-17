<?php
$services = ["catalog-service", "auth-service", "cart-service", "inventory-service", "media-service", "order-service", "payment-service", "promotion-service", "shipping-service"];

foreach ($services as $svc) {
    $path = __DIR__ . "/$svc/app/Http/Controllers/Controller.php";
    if (file_exists($path)) {
        $content = file_get_contents($path);
        
        // Loại bỏ BOM nếu có
        if (substr($content, 0, 3) === "\xEF\xBB\xBF") {
            $content = substr($content, 3);
            file_put_contents($path, $content);
            echo "Da xoa BOM file Controller cua $svc\n";
        } else {
            echo "Khong tim thay BOM o $svc\n";
        }
    }
    
    echo ">> Generating Swagger cho $svc...\n";
    echo shell_exec("cd " . escapeshellarg(__DIR__ . "/$svc") . " && php artisan l5-swagger:generate 2>&1") . "\n";
}
echo "HOAN TAT FIX!";
