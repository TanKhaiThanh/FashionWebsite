<?php

namespace App\Http\Controllers;

use App\Models\UserPoint;
use App\Models\PointTransaction;
use App\Models\MembershipTier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PointController extends Controller
{
    public function getBalance($userId)
    {
        $userPoint = UserPoint::firstOrCreate(
            ['user_id' => $userId],
            ['balance' => 0, 'lifetime_points' => 0]
        );

        $currentTier = $userPoint->current_tier;
        $nextTier = MembershipTier::where('min_points', '>', $userPoint->lifetime_points)
                                  ->orderBy('min_points', 'asc')
                                  ->first();

        return response()->json([
            'user_id' => $userPoint->user_id,
            'balance' => $userPoint->balance,
            'lifetime_points' => $userPoint->lifetime_points,
            'current_tier' => $currentTier ? $currentTier->name : 'Member',
            'multiplier' => $currentTier ? $currentTier->multiplier : 1.0,
            'next_tier' => $nextTier ? [
                'name' => $nextTier->name,
                'min_points' => $nextTier->min_points,
                'points_needed' => $nextTier->min_points - $userPoint->lifetime_points
            ] : null
        ]);
    }

    public function earn(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|integer',
            'order_id' => 'required|integer',
            'order_amount' => 'required|numeric'
        ]);

        try {
            DB::beginTransaction();

            $userPoint = UserPoint::firstOrCreate(
                ['user_id' => $validated['user_id']],
                ['balance' => 0, 'lifetime_points' => 0]
            );

            $currentTier = $userPoint->current_tier;
            $multiplier = $currentTier ? $currentTier->multiplier : 1.0;
            
            // Base calculation: 1000 VND = 1 point
            $basePoints = floor($validated['order_amount'] / 1000);
            $earnedPoints = floor($basePoints * $multiplier);

            $userPoint->balance += $earnedPoints;
            $userPoint->lifetime_points += $earnedPoints;
            $userPoint->save();

            PointTransaction::create([
                'user_id' => $validated['user_id'],
                'points' => $earnedPoints,
                'type' => 'earn',
                'reference_type' => 'order',
                'reference_id' => $validated['order_id'],
                'description' => 'Earned points from order #' . $validated['order_id']
            ]);

            DB::commit();
            return response()->json([
                'message' => 'Points earned successfully',
                'points_earned' => $earnedPoints,
                'new_balance' => $userPoint->balance
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error earning points', 'error' => $e->getMessage()], 500);
        }
    }

    public function redeem(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|integer',
            'points' => 'required|integer|min:1',
            'reference_id' => 'nullable|string' // usually order_id
        ]);

        try {
            DB::beginTransaction();

            $userPoint = UserPoint::where('user_id', $validated['user_id'])->first();

            if (!$userPoint || $userPoint->balance < $validated['points']) {
                DB::rollBack();
                return response()->json(['message' => 'Insufficient point balance'], 400);
            }

            $userPoint->balance -= $validated['points'];
            $userPoint->save();

            PointTransaction::create([
                'user_id' => $validated['user_id'],
                'points' => -$validated['points'],
                'type' => 'redeem',
                'reference_type' => 'order',
                'reference_id' => $validated['reference_id'] ?? null,
                'description' => 'Redeemed points'
            ]);

            DB::commit();
            return response()->json([
                'message' => 'Points redeemed successfully',
                'redeemed_points' => $validated['points'],
                'new_balance' => $userPoint->balance
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Error redeeming points', 'error' => $e->getMessage()], 500);
        }
    }

    public function history($userId)
    {
        $transactions = PointTransaction::where('user_id', $userId)->orderBy('created_at', 'desc')->get();
        return response()->json($transactions);
    }
}
