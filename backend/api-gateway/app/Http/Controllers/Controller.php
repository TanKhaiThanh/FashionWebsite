<?php

namespace App\Http\Controllers;

use OpenApi\Annotations as OA;

/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="API Gateway API",
 *      description="Swagger OpenApi documentation for API Gateway"
 * )
 * 
 * @OA\Server(
 *      url="http://localhost:8000",
 *      description="API Gateway Server"
 * )
 */
abstract class Controller
{
    //
}
