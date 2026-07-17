<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use Illuminate\Http\Request;
use Carbon\Carbon;

class CouponController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/coupons",
     *     summary="Lấy danh sách mã giảm giá",
     *     tags={"Coupons"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Response(response=200, description="Danh sách mã giảm giá")
     * )
     */
    public function index()
    {
        return response()->json(Coupon::all());
    }

    /**
     * @OA\Post(
     *     path="/api/coupons",
     *     summary="Tạo mã giảm giá mới",
     *     tags={"Coupons"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"code","type","value"},
     *             @OA\Property(property="code", type="string"),
     *             @OA\Property(property="type", type="string", enum={"percent","fixed"}),
     *             @OA\Property(property="value", type="number"),
     *             @OA\Property(property="min_order_value", type="number"),
     *             @OA\Property(property="usage_limit", type="integer"),
     *             @OA\Property(property="starts_at", type="string", format="date"),
     *             @OA\Property(property="expires_at", type="string", format="date")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Tạo mã thành công")
     * )
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:coupons',
            'type' => 'required|in:percent,fixed',
            'value' => 'required|numeric|min:0',
            'min_order_value' => 'numeric|min:0',
            'max_discount_amount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'coupon_category' => 'required|in:product,shipping',
            'exclude_sale_items' => 'boolean',
            'is_active' => 'boolean',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at'
        ]);

        $coupon = Coupon::create($validated);
        return response()->json($coupon, 201);
    }

    /**
     * @OA\Post(
     *     path="/api/coupons/validate",
     *     summary="Kiểm tra tính hợp lệ của mã giảm giá",
     *     tags={"Coupons"},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"code","order_value"},
     *             @OA\Property(property="code", type="string"),
     *             @OA\Property(property="order_value", type="number")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Mã hợp lệ"),
     *     @OA\Response(response=400, description="Lỗi logic (hết hạn, ko đủ điều kiện)"),
     *     @OA\Response(response=404, description="Mã không tồn tại")
     * )
     */
    public function validateCoupon(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'order_value' => 'required|numeric'
        ]);

        $coupon = Coupon::where('code', $request->code)->where('is_active', true)->first();

        if (!$coupon) {
            return response()->json(['message' => 'Invalid or inactive coupon code'], 404);
        }

        if ($coupon->expires_at && Carbon::now()->isAfter($coupon->expires_at)) {
            return response()->json(['message' => 'Coupon has expired'], 400);
        }

        if ($request->order_value < $coupon->min_order_value) {
            return response()->json(['message' => "Order value must be at least {$coupon->min_order_value}"], 400);
        }

        return response()->json(['valid' => true, 'coupon' => $coupon]);
    }

    public function update(Request $request, $id)
    {
        $coupon = Coupon::findOrFail($id);
        
        $validated = $request->validate([
            'code' => 'string|unique:coupons,code,'.$id,
            'type' => 'in:percent,fixed',
            'value' => 'numeric|min:0',
            'min_order_value' => 'numeric|min:0',
            'max_discount_amount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'coupon_category' => 'in:product,shipping',
            'exclude_sale_items' => 'boolean',
            'is_active' => 'boolean',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at'
        ]);

        $coupon->update($validated);
        return response()->json($coupon);
    }

    public function destroy($id)
    {
        Coupon::findOrFail($id)->delete();
        return response()->json(['message' => 'Coupon deleted']);
    }
}
