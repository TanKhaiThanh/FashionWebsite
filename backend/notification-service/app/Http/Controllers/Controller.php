<?php

namespace App\Http\Controllers;

use OpenApi\Annotations as OA;

/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="Notification Service API",
 *      description="Swagger OpenApi documentation for Notification Service"
 * )
 * @OA\SecurityScheme(
 *      securityScheme="bearerAuth",
 *      type="http",
 *      scheme="bearer",
 *      bearerFormat="JWT",
 *      description="Enter Token in format (Bearer <token>)"
 * )
 */
abstract class Controller
{
    /**
     * @OA\Get(
     *     path="/api/notification/dummy",
     *     summary="Dummy Endpoint",
     *     @OA\Response(response=200, description="OK")
     * )
     */
    public function dummy() {}
}
