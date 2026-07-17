<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use Illuminate\Http\Request;

class ProductVariantController extends Controller
{
    public function index()
    {
        return response()->json(ProductVariant::with('product')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'color' => 'nullable|string|max:50',
            'size' => 'nullable|string|max:50',
            'price_modifier' => 'numeric',
            'sku' => 'required|string|unique:product_variants',
            'image' => 'nullable|string'
        ]);

        $variant = ProductVariant::create($validated);
        return response()->json($variant, 201);
    }

    public function show($id)
    {
        return response()->json(ProductVariant::with('product')->findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $variant = ProductVariant::findOrFail($id);

        $validated = $request->validate([
            'color' => 'nullable|string|max:50',
            'size' => 'nullable|string|max:50',
            'price_modifier' => 'numeric',
            'sku' => 'nullable|string|unique:product_variants,sku,' . $id,
            'image' => 'nullable|string'
        ]);

        $variant->update($validated);
        return response()->json($variant);
    }
    
    public function destroy($id)
    {
        $variant = ProductVariant::findOrFail($id);
        $variant->delete();
        return response()->json(['message' => 'Variant deleted successfully']);
    }
}
