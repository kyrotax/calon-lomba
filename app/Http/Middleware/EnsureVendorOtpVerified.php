<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureVendorOtpVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role === 'vendor' && is_null($user->otp_verified_at)) {
            return redirect()->route('vendor.otp.show');
        }

        return $next($request);
    }
}
