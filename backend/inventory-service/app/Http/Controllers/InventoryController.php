<?php

namespace App\Http\Controllers;

use App\Models\InventoryTransaction;
use App\Models\Stock;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/inventory/check",
     *     summary="Kiểm tra tồn kho",
     *     tags={"Inventory"},
     *     @OA\Parameter(name="product_id", in="query", required=true, @OA\Schema(type="integer")),
     *     @OA\Parameter(name="product_variant_id", in="query", required=false, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="Trả về số lượng tồn kho khả dụng")
     * )
     */
    public function checkStock(Request $request)
    {
        $request->validate([
            'product_id' => 'required|integer',
            'product_variant_id' => 'nullable|integer'
        ]);

        $query = Stock::where('product_id', $request->product_id);
        if ($request->has('product_variant_id')) {
            $query->where('product_variant_id', $request->product_variant_id);
        } else {
            $query->whereNull('product_variant_id');
        }

        $stock = $query->first();

        return response()->json([
            'product_id' => $request->product_id,
            'product_variant_id' => $request->product_variant_id,
            'available_qty' => $stock ? $stock->available_qty : 0,
            'reserved_qty' => $stock ? $stock->reserved_qty : 0,
        ]);
    }

    public function reserve(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.product_id' => 'required|integer',
            'items.*.product_variant_id' => 'nullable|integer',
            'items.*.quantity' => 'required|integer|min:1',
            'reference_id' => 'required|string'
        ]);

        try {
            DB::beginTransaction();

            foreach ($validated['items'] as $item) {
                // Determine whether product_variant_id is specified
                $query = Stock::where('product_id', $item['product_id']);
                if (isset($item['product_variant_id'])) {
                    $query->where('product_variant_id', $item['product_variant_id']);
                } else {
                    $query->whereNull('product_variant_id');
                }

                $stock = $query->lockForUpdate()->first();

                if (!$stock || $stock->available_qty < $item['quantity']) {
                    DB::rollBack();
                    return response()->json(['message' => 'Not enough stock for product ' . $item['product_id']], 400);
                }

                $stock->available_qty -= $item['quantity'];
                $stock->reserved_qty += $item['quantity'];
                $stock->save();

                InventoryTransaction::create([
                    'product_id' => $item['product_id'],
                    'product_variant_id' => $item['product_variant_id'] ?? null,
                    'type' => 'out', // logically reserved
                    'quantity' => $item['quantity'],
                    'reference_id' => $validated['reference_id']
                ]);
            }

            DB::commit();
            return response()->json(['message' => 'Stock reserved successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error reserving stock', 'error' => $e->getMessage()], 500);
        }
    }

    public function confirmReservation(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.product_id' => 'required|integer',
            'items.*.product_variant_id' => 'nullable|integer',
            'items.*.quantity' => 'required|integer|min:1'
        ]);

        try {
            DB::beginTransaction();

            foreach ($validated['items'] as $item) {
                $query = Stock::where('product_id', $item['product_id']);
                if (isset($item['product_variant_id'])) {
                    $query->where('product_variant_id', $item['product_variant_id']);
                } else {
                    $query->whereNull('product_variant_id');
                }

                $stock = $query->lockForUpdate()->first();

                if ($stock && $stock->reserved_qty >= $item['quantity']) {
                    $stock->reserved_qty -= $item['quantity'];
                    $stock->save();
                } else {
                    DB::rollBack();
                    return response()->json(['message' => 'Invalid reserved stock confirmation or insufficient reserved stock'], 400);
                }
            }

            DB::commit();
            return response()->json(['message' => 'Reservation confirmed successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error confirming reservation', 'error' => $e->getMessage()], 500);
        }
    }

    public function releaseReservation(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.product_id' => 'required|integer',
            'items.*.product_variant_id' => 'nullable|integer',
            'items.*.quantity' => 'required|integer|min:1'
        ]);

        try {
            DB::beginTransaction();

            foreach ($validated['items'] as $item) {
                $query = Stock::where('product_id', $item['product_id']);
                if (isset($item['product_variant_id'])) {
                    $query->where('product_variant_id', $item['product_variant_id']);
                } else {
                    $query->whereNull('product_variant_id');
                }

                $stock = $query->lockForUpdate()->first();

                if ($stock && $stock->reserved_qty >= $item['quantity']) {
                    $stock->reserved_qty -= $item['quantity'];
                    $stock->available_qty += $item['quantity'];
                    $stock->save();
                    
                    InventoryTransaction::create([
                        'product_id' => $item['product_id'],
                        'product_variant_id' => $item['product_variant_id'] ?? null,
                        'type' => 'in',
                        'quantity' => $item['quantity'],
                        'reference_id' => 'cancel_' . uniqid()
                    ]);
                }
            }

            DB::commit();
            return response()->json(['message' => 'Reservation released successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error releasing reservation', 'error' => $e->getMessage()], 500);
        }
    }

    public function restock(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|integer',
            'product_variant_id' => 'nullable|integer',
            'quantity' => 'required|integer|min:1',
            'warehouse_location' => 'nullable|string',
            'reference_id' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            $query = Stock::where('product_id', $validated['product_id']);
            if (isset($validated['product_variant_id'])) {
                $query->where('product_variant_id', $validated['product_variant_id']);
            } else {
                $query->whereNull('product_variant_id');
            }

            $stock = $query->lockForUpdate()->first();

            if ($stock) {
                $stock->available_qty += $validated['quantity'];
                $stock->save();
            } else {
                $stock = Stock::create([
                    'product_id' => $validated['product_id'],
                    'product_variant_id' => $validated['product_variant_id'] ?? null,
                    'available_qty' => $validated['quantity'],
                    'warehouse_location' => $validated['warehouse_location'] ?? null,
                ]);
            }

            InventoryTransaction::create([
                'product_id' => $validated['product_id'],
                'product_variant_id' => $validated['product_variant_id'] ?? null,
                'type' => 'in',
                'quantity' => $validated['quantity'],
                'reference_id' => $validated['reference_id'] ?? null
            ]);

            DB::commit();
            return response()->json(['message' => 'Restocked successfully', 'stock' => $stock]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error restocking', 'error' => $e->getMessage()], 500);
        }
    }
}
