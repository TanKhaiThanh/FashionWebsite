<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class GatewayController extends Controller
{
    private $servicesMap = [
        'catalog' => 'http://catalog-service', // Docker internal name assuming port 80
        'inventory' => 'http://inventory-service',
        'order' => 'http://order-service',
        'cart' => 'http://cart-service',
        'payment' => 'http://payment-service',
        'auth' => 'http://auth-service',
        'promotion' => 'http://promotion-service',
        'shipping' => 'http://shipping-service',
        'notification' => 'http://notification-service',
        'media' => 'http://media-service',
    ];

    public function forward(Request $request, $service, $path = '')
    {
        if (!isset($this->servicesMap[$service])) {
            return response()->json(['message' => 'Service not found'], 404);
        }

        $url = $this->servicesMap[$service] . '/api/' . $path;
        
        $response = Http::send($request->method(), $url, [
            'query' => $request->query(),
            'json' => $request->all(),
            'headers' => $request->headers->all()
        ]);

        return response($response->body(), $response->status())
            ->withHeaders($response->headers());
    }

    public function swaggerDocs($service)
    {
        if (!isset($this->servicesMap[$service])) {
            return response()->json(['message' => 'Service not found'], 404);
        }

        // Fetch JSON from the corresponding container at /docs
        $url = $this->servicesMap[$service] . '/docs';
        $response = Http::get($url);

        if ($response->successful()) {
            $data = json_decode($response->body(), true);
            if (isset($data['paths']) && is_array($data['paths'])) {
                $newPaths = [];
                foreach ($data['paths'] as $path => $methods) {
                    // Replace ^/api/ with /api/{service}/
                    $newPath = preg_replace('#^/api/#', '/api/' . $service . '/', $path);
                    $newPaths[$newPath] = $methods;
                }
                $data['paths'] = $newPaths;
            }
            // Add or overwrite the server URL so Swagger UI knows the base URL
            $data['servers'] = [
                ['url' => url('/')]
            ];
            
            return response()->json($data);
        }

        return response($response->body(), $response->status())
            ->withHeaders(['Content-Type' => 'application/json']);
    }
}
