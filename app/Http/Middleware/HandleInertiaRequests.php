<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $vendorProfile = null;
        $studentProfile = null;

        if ($user && $user->role === 'vendor') {
            $profile = $user->vendorProfile;
            $vendorProfile = [
                'name' => $user->name,
                'email' => $user->email,
                'is_verified' => !is_null($user->email_verified_at),
                'organization_name' => $profile?->organization_name,
                'organization_type' => $profile?->organization_type,
                'description' => $profile?->description,
                'website_url' => $profile?->website_url,
                'contact_email' => $profile?->contact_email,
                'contact_phone' => $profile?->contact_phone,
                'logo_path' => $profile?->logo_path,
                'logo_url' => $profile?->logo_path ? Storage::disk('public')->url($profile->logo_path) : null,
                'is_profile_complete' => (bool) ($profile?->is_profile_complete ?? false),
            ];
        }

        if ($user && $user->role === 'student') {
            $profile = $user->studentProfile;
            $studentProfile = [
                'name' => $user->name,
                'email' => $user->email,
                'nim' => $profile?->nim,
                'prodi' => $profile?->prodi,
                'fakultas' => $profile?->fakultas,
                'angkatan' => $profile?->angkatan,
                'bio' => $profile?->bio ?? '',
                'skills' => $profile?->skills ?? [],
                'portfolio_links' => $profile?->portfolio_links ?? [],
            ];
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ] : null,
            ],
            'vendorProfile' => $vendorProfile,
            'studentProfile' => $studentProfile,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
