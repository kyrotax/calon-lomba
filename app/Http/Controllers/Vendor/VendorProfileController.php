<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\VendorProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VendorProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $profile = $user->vendorProfile ?? VendorProfile::create([
            'user_id' => $user->id,
            'organization_name' => $user->organization_name ?? $user->name,
            'organization_type' => 'komunitas',
            'contact_email' => $user->email,
            'contact_phone' => $user->phone,
            'is_profile_complete' => false,
        ]);

        return Inertia::render('Vendor/Profile', [
            'profil' => [
                'nama_organisasi' => $profile->organization_name,
                'tipe_organisasi' => $profile->organization_type,
                'deskripsi' => $profile->description ?? '',
                'tautan_website' => $profile->website_url ?? '',
                'email_kontak' => $profile->contact_email ?? $user->email,
                'telepon_kontak' => $profile->contact_phone ?? $user->phone ?? '',
                'logo_url' => $profile->logo_path ? Storage::disk('public')->url($profile->logo_path) : null,
                'is_profile_complete' => $profile->is_profile_complete,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nama_organisasi' => ['required', 'string', 'max:150'],
            'tipe_organisasi' => ['required', 'in:komunitas,himpunan,perusahaan,instansi,lainnya'],
            'deskripsi' => ['required', 'string', 'max:2000'],
            'tautan_website' => ['nullable', 'url', 'starts_with:https://', 'max:255'],
            'email_kontak' => ['required', 'email', 'max:150'],
            'telepon_kontak' => ['required', 'string', 'regex:/^\+62[0-9]{8,13}$/'],
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:1024'],
        ], [
            'tautan_website.starts_with' => 'Tautan website harus diawali dengan https://',
            'telepon_kontak.regex' => 'Nomor telepon harus menggunakan format E.164 Indonesia (+62xxxxxxxxxx).',
            'logo.mimes' => 'Logo harus berformat JPG, PNG, atau WebP (SVG tidak diperbolehkan).',
            'logo.max' => 'Ukuran logo maksimal 1 MB.',
        ]);

        $user = $request->user();
        $profile = $user->vendorProfile ?? new VendorProfile(['user_id' => $user->id]);

        if ($request->hasFile('logo')) {
            if ($profile->logo_path) {
                Storage::disk('public')->delete($profile->logo_path);
            }
            $profile->logo_path = $request->file('logo')->store('vendor-logos', 'public');
        }

        $profile->organization_name = $data['nama_organisasi'];
        $profile->organization_type = $data['tipe_organisasi'];
        $profile->description = $data['deskripsi'];
        $profile->website_url = $data['tautan_website'] ?: null;
        $profile->contact_email = $data['email_kontak'];
        $profile->contact_phone = $data['telepon_kontak'];
        $profile->is_profile_complete = true;
        $profile->save();

        $user->update(['organization_name' => $data['nama_organisasi']]);

        return back()->with('success', 'Profil organisasi berhasil disimpan.');
    }
}
