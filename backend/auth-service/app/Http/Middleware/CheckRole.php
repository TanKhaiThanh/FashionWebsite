<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json(['error' => 'Unauthorized - Token is missing'], 401);
        }

        if (strpos($token, '|') !== false) {
            $tokenParts = explode('|', $token);
            $plainTextToken = $tokenParts[1];
        } else {
            $plainTextToken = $token;
        }

        $hashedToken = hash('sha256', $plainTextToken);

        $accessToken = DB::table('personal_access_tokens')->where('token', $hashedToken)->first();

        if (!$accessToken || ($accessToken->expires_at && strtotime($accessToken->expires_at) < time())) {
            return response()->json(['error' => 'Unauthorized - Invalid or expired token'], 401);
        }

        $user = DB::table('users')->where('id', $accessToken->tokenable_id)->first();

        if (!$user) {
            return response()->json(['error' => 'Unauthorized - User not found'], 401);
        }

        if (!empty($roles) && !in_array($user->role, $roles)) {
            return response()->json(['error' => 'Forbidden - Insufficient permissions'], 403);
        }

        $request->merge([
            'auth_user_id' => $user->id,
            'auth_role' => $user->role,
        ]);

        return $next($request);
    }
}
