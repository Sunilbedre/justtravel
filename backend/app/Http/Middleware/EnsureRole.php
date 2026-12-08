<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (!$user instanceof User || !$user->is_active) {
            return response()->json(['message' => 'Staff authentication required.'], 403);
        }

        if (!empty($roles) && !$user->hasAnyRole($roles)) {
            return response()->json(['message' => 'Insufficient permissions for your role (' . $user->role . ').'], 403);
        }

        return $next($request);
    }
}
