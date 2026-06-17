<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/payments/initialize",
     *     summary="Khởi tạo giao dịch thanh toán",
     *     tags={"Payments"},
     *     security={{"bearerAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"order_id","amount","payment_method"},
     *             @OA\Property(property="order_id", type="integer"),
     *             @OA\Property(property="amount", type="number"),
     *             @OA\Property(property="payment_method", type="string", example="vnpay")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Trả về URL thanh toán")
     * )
     */
    public function initializePayment(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|integer',
            'amount' => 'required|numeric',
            'payment_method' => 'required|string'
        ]);

        $payment = Payment::create([
            'order_id' => $validated['order_id'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'status' => 'pending'
        ]);

        // Logic for generating VNPay URL would go here
        $paymentUrl = "https://vnpay.sandbox.com/pay?payment_id=" . $payment->id;

        return response()->json(['payment_url' => $paymentUrl, 'payment' => $payment]);
    }

    /**
     * @OA\Post(
     *     path="/api/payments/callback",
     *     summary="Xử lý webhook thanh toán từ Gateway (ví dụ VNPay)",
     *     tags={"Payments"},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="payment_id", type="integer"),
     *             @OA\Property(property="status", type="string", enum={"success","failed"}),
     *             @OA\Property(property="transaction_id", type="string")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Đã nhận webhook")
     * )
     */
    public function handleCallback(Request $request)
    {
        // Handle webhook from gateway
        $paymentId = $request->input('payment_id');
        $status = $request->input('status'); // e.g. success or failed
        
        $payment = Payment::findOrFail($paymentId);
        $payment->status = $status;
        $payment->transaction_id = $request->input('transaction_id');
        $payment->save();

        return response()->json(['message' => 'Payment status updated']);
    }

    /**
     * @OA\Post(
     *     path="/api/payments/refund",
     *     summary="Xử lý hoàn tiền giao dịch",
     *     tags={"Payments"},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="payment_id", type="integer"),
     *             @OA\Property(property="refund_amount", type="number"),
     *             @OA\Property(property="refund_reason", type="string")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Đã ghi nhận yêu cầu hoàn tiền")
     * )
     */
    public function refund(Request $request)
    {
        $validated = $request->validate([
            'payment_id' => 'required|integer|exists:payments,id',
            'refund_amount' => 'required|numeric|min:0',
            'refund_reason' => 'nullable|string'
        ]);

        $payment = Payment::findOrFail($validated['payment_id']);

        if ($payment->status !== 'success') {
            return response()->json(['message' => 'Cannot refund incomplete payment'], 400);
        }

        if ($payment->amount < $payment->refund_amount + $validated['refund_amount']) {
            return response()->json(['message' => 'Refund amount exceeds remaining payment amount'], 400);
        }

        $payment->refund_amount += $validated['refund_amount'];
        $payment->refund_reason = $validated['refund_reason'];
        
        // Logically we would call 3rd party API (like VNPay Refund API) here
        // If success, we update the status, else throw error

        $payment->status = 'refunded';
        $payment->save();

        return response()->json(['message' => 'Refund processed successfully', 'payment' => $payment]);
    }
}
