<?php

namespace App\Http\Controllers;

use OpenApi\Annotations as OA;

/**
 * @OA\Info(
 *      version="1.0.0",
 *      title="Payment Service API",
 *      description="Swagger OpenApi documentation for Payment Service"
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
     *     path="/api/payment-service/dummy",
     *     summary="Dummy Endpoint for payment-service",
     *     @OA\Response(response=200, description="OK")
     * )
     */
    public function dummy() {}
}
