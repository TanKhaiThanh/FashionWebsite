<?php

namespace App\Http\Controllers;

use OpenApi\Annotations as OA;

/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="Promotion Service API",
 *      description="Swagger OpenApi documentation for Promotion Service"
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
    //
    /**
     * @OA\Get(
     *     path="/api/promotion-service/dummy",
     *     summary="Dummy Endpoint for promotion-service",
     *     @OA\Response(response=200, description="OK")
     * )
     */
    public function dummy() {}
}
