<?php

namespace App\Http\Controllers;

use App\Models\ReturnRequest;
use App\Models\Order;
use Illuminate\Http\Request;

class ReturnRequestController extends Controller
{
    public function index(Request $request)
    {
        $query = ReturnRequest::query();
        
        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        return response()->json($query->with('order')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'user_id' => 'required|integer',
            'reason' => 'required|string',
            'description' => 'nullable|string'
        ]);

        $order = Order::where('id', $validated['order_id'])->where('user_id', $validated['user_id'])->first();
        if (!$order) {
            return response()->json(['message' => 'Order not found or access denied'], 404);
        }

        // Must be a completed or delivered order to request return
        // Simplification for thesis project
        $existing = ReturnRequest::where('order_id', $validated['order_id'])->first();
        if ($existing) {
            return response()->json(['message' => 'Return request already exists for this order'], 400);
        }

        $validated['status'] = 'pending';
        // Assume maximum refund is the total order value
        $validated['refund_amount'] = $order->total_amount;

        $returnReq = ReturnRequest::create($validated);

        return response()->json(['message' => 'Return request created successfully', 'return_request' => $returnReq], 201);
    }

    public function show($id)
    {
        return response()->json(ReturnRequest::with('order')->findOrFail($id));
    }

    public function updateStatus(Request $request, $id)
    {
        $returnReq = ReturnRequest::findOrFail($id);
        
        $validated = $request->validate([
            'status' => 'required|in:pending,approved,rejected,completed',
            'refund_amount' => 'nullable|numeric|min:0',
            'admin_note' => 'nullable|string'
        ]);

        $returnReq->update($validated);

        return response()->json(['message' => 'Return request updated', 'return_request' => $returnReq]);
    }
}
