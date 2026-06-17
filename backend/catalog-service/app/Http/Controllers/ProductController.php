<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * @OA\Get(
     *      path="/api/products",
     *      operationId="getProductList",
     *      tags={"Products"},
     *      summary="Lấy danh sách sản phẩm",
     *      description="Trả về toàn bộ danh sách sản phẩm theo kèm categories và variants",
     *      @OA\Response(
     *          response=200,
     *          description="Thành công",
     *       )
     *     )
     */
    public function index()
    {
        return response()->json(Product::with(['category', 'variants'])->get());
    }

    /**
     * @OA\Post(
     *     path="/api/products",
     *     summary="Tạo mới một sản phẩm",
     *     tags={"Products"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"category_id","name","slug","price"},
     *             @OA\Property(property="category_id", type="integer", example=1),
     *             @OA\Property(property="name", type="string", example="Áo thun mới"),
     *             @OA\Property(property="slug", type="string", example="ao-thun-moi"),
     *             @OA\Property(property="price", type="number", example=150000)
     *         )
     *     ),
     *     @OA\Response(response=201, description="Thành công"),
     *     @OA\Response(response=422, description="Lỗi dữ liệu")
     * )
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'slug' => 'required|string|unique:products',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'status' => 'string|in:active,inactive'
        ]);

        $product = Product::create($validated);
        return response()->json($product, 201);
    }

    /**
     * @OA\Get(
     *     path="/api/products/{id}",
     *     summary="Lấy chi tiết một sản phẩm",
     *     tags={"Products"},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Thành công"),
     *     @OA\Response(response=404, description="Không tìm thấy")
     * )
     */
    public function show($id)
    {
        $product = Product::with(['category', 'variants'])->findOrFail($id);
        return response()->json($product);
    }

    /**
     * @OA\Put(
     *     path="/api/products/{id}",
     *     summary="Cập nhật sản phẩm",
     *     tags={"Products"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\RequestBody(
     *         @OA\JsonContent(
     *             @OA\Property(property="name", type="string", example="Áo thun cập nhật"),
     *             @OA\Property(property="price", type="number", example=200000)
     *         )
     *     ),
     *     @OA\Response(response=200, description="Thành công")
     * )
     */
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        
        $validated = $request->validate([
            'category_id' => 'exists:categories,id',
            'name' => 'string|max:255',
            'slug' => 'string|unique:products,slug,' . $product->id,
            'description' => 'nullable|string',
            'price' => 'numeric|min:0',
            'status' => 'string|in:active,inactive'
        ]);

        $product->update($validated);
        return response()->json($product);
    }

    /**
     * @OA\Delete(
     *     path="/api/products/{id}",
     *     summary="Xóa sản phẩm",
     *     tags={"Products"},
     *     security={{"bearerAuth":{}}},
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Xóa thành công")
     * )
     */
    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();
        return response()->json(['message' => 'Product deleted successfully']);
    }
}
