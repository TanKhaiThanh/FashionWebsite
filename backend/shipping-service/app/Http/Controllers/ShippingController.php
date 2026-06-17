<?php

namespace App\Http\Controllers;

use App\Models\ShippingInfo;
use Illuminate\Http\Request;

class ShippingController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/shipping",
     *     summary="Tạo thông tin giao hàng",
     *     tags={"Shipping"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"order_id","recipient_name","address","phone_number"},
     *             @OA\Property(property="order_id", type="integer"),
     *             @OA\Property(property="recipient_name", type="string"),
     *             @OA\Property(property="address", type="string"),
     *             @OA\Property(property="phone_number", type="string")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Đã tạo")
     * )
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|integer',
            'recipient_name' => 'required|string',
            'address' => 'required|string',
            'phone_number' => 'required|string'
        ]);

        $shipping = ShippingInfo::create(array_merge($validated, ['status' => 'pending']));
        return response()->json($shipping, 201);
    }

    /**
     * @OA\Get(
     *     path="/api/shipping/{orderId}",
     *     summary="Xem trạng thái giao hàng theo orderId",
     *     tags={"Shipping"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="orderId", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Chi tiết shipping")
     * )
     */
    public function show($orderId)
    {
        return response()->json(ShippingInfo::where('order_id', $orderId)->firstOrFail());
    }

    /**
     * @OA\Patch(
     *     path="/api/shipping/{id}/status",
     *     summary="Cập nhật trạng thái giao hàng",
     *     tags={"Shipping"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="status", type="string"),
     *             @OA\Property(property="tracking_number", type="string")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Đã cập nhật")
     * )
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string', 'tracking_number' => 'nullable|string']);
        
        $shipping = ShippingInfo::findOrFail($id);
        $shipping->status = $request->status;
        if ($request->has('tracking_number')) {
            $shipping->tracking_number = $request->tracking_number;
        }
        $shipping->save();

        return response()->json($shipping);
    }
}
