<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use OpenApi\Annotations as OA;

/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="API Gateway API",
 *      description="Swagger OpenApi documentation for ASMAW Microservices API Gateway"
 * )
 * @OA\Server(
 *      url="http://localhost:8000",
 *      description="API Gateway Server"
 * )
 */
class GatewayController extends Controller
{
    private $servicesMap = [
        'catalog' => 'catalog-service',
        'inventory' => 'inventory-service',
        'order' => 'order-service',
        'cart' => 'cart-service',
        'payment' => 'payment-service',
        'auth' => 'auth-service',
        'promotion' => 'promotion-service',
        'shipping' => 'shipping-service',
        'notification' => 'notification-service',
        'media' => 'media-service',
    ];

    private function getServiceUrl($serviceName)
    {
        // Trong môi trường Docker Compose, ta có thể dùng trực tiếp hostname của container
        // Việc này bỏ qua hoàn toàn bước gọi lấy IP từ Consul, giúp request xử lý tức thì (0ms)
        // thay vì mất 2s timeout cho mỗi request.
        return "http://{$serviceName}";
    }

    public function forward(Request $request, $service, $path = '')
    {
        if (!isset($this->servicesMap[$service])) {
            return response()->json(['message' => 'Service not found'], 404);
        }

        $serviceName = $this->servicesMap[$service];
        $baseUrl = $this->getServiceUrl($serviceName);
        $url = $baseUrl . '/api/' . $path;

        // Kiểm tra nếu request chứa file (multipart/form-data)
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $httpRequest = Http::timeout(15)
                ->attach('file', file_get_contents($file->getRealPath()), $file->getClientOriginalName());

            // Forward thêm các field text khác
            foreach ($request->except('file') as $key => $value) {
                $httpRequest = $httpRequest->attach($key, $value);
            }

            // Forward Authorization header
            $authHeader = $request->header('Authorization');
            if ($authHeader) {
                $httpRequest = $httpRequest->withHeaders(['Authorization' => $authHeader]);
            }

            $response = $httpRequest->post($url);
        } else {
            $headers = $request->headers->all();
            // Xóa các header gây lỗi khi proxy
            unset($headers['host']);
            unset($headers['accept-encoding']);
            unset($headers['content-length']);
            unset($headers['connection']);

            $options = [
                'query' => $request->query(),
                'headers' => $headers,
            ];

            // GET/HEAD không gửi body
            if (!in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'])) {
                $options['json'] = $request->all();
            }

            $response = Http::timeout(10)->send($request->method(), $url, $options);
        }

        $resHeaders = $response->headers();
        // Xóa hop-by-hop headers từ response
        unset($resHeaders['transfer-encoding']);
        unset($resHeaders['content-encoding']);
        unset($resHeaders['connection']);

        return response($response->body(), $response->status())
            ->withHeaders($resHeaders);
    }

    /**
     * @OA\Get(
     *     path="/api/docs/{service}",
     *     summary="Get swagger documentation for a specific microservice",
     *     tags={"Documentation"},
     *     @OA\Parameter(
     *         name="service",
     *         in="path",
     *         required=true,
     *         @OA\Schema(type="string")
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Successful operation"
     *     )
     * )
     */
    public function swaggerDocs($service)
    {
        if (!isset($this->servicesMap[$service])) {
            return response()->json(['message' => 'Service not found'], 404);
        }

        $serviceName = $this->servicesMap[$service];
        $baseUrl = $this->getServiceUrl($serviceName);
        $url = $baseUrl . '/docs';
        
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
