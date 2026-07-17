<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Events\OrderCreated;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/orders",
     *     summary="Lấy danh sách đơn hàng",
     *     tags={"Orders"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="user_id", in="query", required=false, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Danh sách đơn hàng")
     * )
     */
    public function index(Request $request)
    {
        $role = $request->input('auth_role', 'customer');
        $authUserId = $request->input('auth_user_id');

        $query = Order::with('items')->orderBy('created_at', 'desc');

        if ($role === 'customer') {
            // Khách hàng vĩnh viễn chỉ được xem đơn của mình
            $query->where('user_id', $authUserId);
        } else {
            // Admin/Staff có thể xem tất cả, hoặc filter theo user_id nếu muốn
            $filterUserId = $request->query('user_id');
            if ($filterUserId) {
                $query->where('user_id', $filterUserId);
            }
        }

        // Apply pagination
        $perPage = $request->query('page') ? 10 : 1000;
        return response()->json($query->paginate($perPage));
    }

    /**
     * @OA\Post(
     *     path="/api/orders",
     *     summary="Tạo đơn hàng mới",
     *     tags={"Orders"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"user_id","total_amount","subtotal","shipping_address","payment_method","items"},
     *             @OA\Property(property="user_id", type="integer"),
     *             @OA\Property(property="total_amount", type="number"),
     *             @OA\Property(property="subtotal", type="number"),
     *             @OA\Property(property="shipping_address", type="string"),
     *             @OA\Property(property="payment_method", type="string", example="COD"),
     *             @OA\Property(
     *                 property="items",
     *                 type="array",
     *                 @OA\Items(
     *                     type="object",
     *                     @OA\Property(property="product_id", type="integer"),
     *                     @OA\Property(property="product_name", type="string"),
     *                     @OA\Property(property="price", type="number"),
     *                     @OA\Property(property="quantity", type="integer", example=1)
     *                 )
     *             )
     *         )
     *     ),
     *     @OA\Response(response=201, description="Đơn hàng được tạo thành công")
     * )
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|integer',
            'total_amount' => 'required|numeric',
            'subtotal' => 'required|numeric',
            'coupon_discount' => 'nullable|numeric',
            'points_discount' => 'nullable|numeric',
            'points_earned' => 'nullable|integer',
            'points_used' => 'nullable|integer',
            'shipping_address' => 'required|string',
            'payment_method' => 'required|string',
            'items' => 'required|array',
            'items.*.product_id' => 'required|integer',
            'items.*.product_variant_id' => 'nullable|integer',
            'items.*.product_name' => 'required|string',
            'items.*.price' => 'required|numeric',
            'items.*.quantity' => 'required|integer|min:1'
        ]);

        $order = Order::create([
            'user_id' => $validated['user_id'],
            'total_amount' => $validated['total_amount'],
            'subtotal' => $validated['subtotal'],
            'coupon_discount' => $validated['coupon_discount'] ?? 0,
            'points_discount' => $validated['points_discount'] ?? 0,
            'points_earned' => $validated['points_earned'] ?? 0,
            'points_used' => $validated['points_used'] ?? 0,
            'shipping_address' => $validated['shipping_address'],
            'payment_method' => $validated['payment_method'],
            'status' => 'pending'
        ]);

        foreach ($validated['items'] as $item) {
            OrderItem::create(array_merge($item, ['order_id' => $order->id]));
        }

        // Trigger Event Pusher
        broadcast(new OrderCreated($order));

        return response()->json($order->load('items'), 201);
    }

    /**
     * @OA\Get(
     *     path="/api/orders/{id}",
     *     summary="Lấy chi tiết đơn hàng",
     *     tags={"Orders"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Chi tiết đơn hàng")
     * )
     */
    public function show($id)
    {
        return response()->json(Order::with('items')->findOrFail($id));
    }

    /**
     * @OA\Patch(
     *     path="/api/orders/{id}/status",
     *     summary="Cập nhật trạng thái đơn hàng",
     *     tags={"Orders"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="status", type="string", enum={"pending","confirmed","shipped","delivered","cancelled"})
     *         )
     *     ),
     *     @OA\Response(response=200, description="Cập nhật thành công")
     * )
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string|in:pending,confirmed,shipped,delivered,cancelled']);
        
        $order = Order::findOrFail($id);
        $order->update(['status' => $request->status]);

        return response()->json($order);
    }
}
