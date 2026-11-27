<?php

namespace App\Http\Controllers\Vendor;

use App\Contracts\OtpSenderInterface;
use App\Http\Controllers\Controller;
use App\Models\OtpVerification;
use App\Models\User;
use App\Models\VendorProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class VendorRegisterController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Vendor/Auth/Register');
    }

    public function store(Request $request, OtpSenderInterface $otpSender): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:120'],
            'nama_organisasi' => ['required', 'string', 'max:150'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'telepon' => ['required', 'string', 'regex:/^\+62[0-9]{8,13}$/'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'telepon.regex' => 'Nomor telepon harus menggunakan format E.164 Indonesia (+62xxxxxxxxxx).',
        ]);

        $user = User::create([
            'name' => $data['nama'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => 'vendor',
            'phone' => $data['telepon'],
            'organization_name' => $data['nama_organisasi'],
            'is_active' => true,
            'otp_verified_at' => null,
        ]);

        VendorProfile::create([
            'user_id' => $user->id,
            'organization_name' => $data['nama_organisasi'],
            'organization_type' => 'komunitas',
            'contact_email' => $data['email'],
            'contact_phone' => $data['telepon'],
            'is_profile_complete' => false,
        ]);

        $kodeOtp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        OtpVerification::create([
            'user_id' => $user->id,
            'otp_hash' => Hash::make($kodeOtp),
            'expires_at' => now()->addMinutes(10),
            'last_sent_at' => now(),
            'attempts' => 0,
        ]);

        $otpSender->send($user, $kodeOtp);

        Auth::login($user);

        return redirect()->route('vendor.otp.show')
            ->with('success', 'Registrasi berhasil! Silakan masukkan kode OTP yang dikirim ke email Anda.');
    }
}
