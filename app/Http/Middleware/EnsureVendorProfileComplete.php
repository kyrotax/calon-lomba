<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureVendorProfileComplete
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->role === 'vendor') {
            $profile = $user->vendorProfile;
            if (! $profile || ! $profile->is_profile_complete) {
                return redirect()->route('vendor.profile.edit')
                    ->with('error', 'Lengkapi profil organisasi Anda terlebih dahulu sebelum mengelola lomba.');
            }
        }

        return $next($request);
    }
}
