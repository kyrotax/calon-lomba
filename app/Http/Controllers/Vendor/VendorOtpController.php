<?php

namespace App\Http\Controllers\Vendor;

use App\Contracts\OtpSenderInterface;
use App\Http\Controllers\Controller;
use App\Models\OtpVerification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class VendorOtpController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if (! is_null($user->otp_verified_at)) {
            return redirect()->route('vendor.profile.edit');
        }

        $latestOtp = OtpVerification::where('user_id', $user->id)
            ->latest()
            ->first();

        $sisaCooldown = 0;
        if ($latestOtp && $latestOtp->last_sent_at) {
            $elapsed = (int) $latestOtp->last_sent_at->diffInSeconds(now());
            $sisaCooldown = max(0, 60 - $elapsed);
        }

        return Inertia::render('Vendor/Auth/VerifyOtp', [
            'email' => $user->email,
            'sisaCooldown' => $sisaCooldown,
        ]);
    }

    public function verify(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_otp' => ['required', 'string', 'digits:6'],
        ]);

        $user = $request->user();

        $otp = OtpVerification::where('user_id', $user->id)
            ->whereNull('verified_at')
            ->latest()
            ->first();

        if (! $otp || $otp->expires_at->isPast()) {
            return back()->withErrors([
                'kode_otp' => 'Kode OTP tidak ditemukan atau sudah kedaluwarsa. Silakan kirim ulang.',
            ]);
        }

        if (! Hash::check($data['kode_otp'], $otp->otp_hash)) {
            $otp->increment('attempts');

            return back()->withErrors([
                'kode_otp' => 'Kode OTP tidak sesuai. Silakan periksa kembali.',
            ]);
        }

        $otp->update(['verified_at' => now()]);
        $user->update(['otp_verified_at' => now()]);

        return redirect()->route('vendor.profile.edit')
            ->with('success', 'Email berhasil diverifikasi! Lengkapi profil organisasi Anda.');
    }

    public function resend(Request $request, OtpSenderInterface $otpSender): RedirectResponse|HttpResponse
    {
        $user = $request->user();

        $latestOtp = OtpVerification::where('user_id', $user->id)
            ->latest()
            ->first();

        if ($latestOtp && $latestOtp->last_sent_at) {
            $elapsed = (int) $latestOtp->last_sent_at->diffInSeconds(now());
            if ($elapsed < 60) {
                $sisa = 60 - $elapsed;

                return response([
                    'message' => "Tunggu {$sisa} detik sebelum mengirim ulang kode OTP.",
                    'sisa_cooldown' => $sisa,
                ], 429);
            }
        }

        $kodeOtp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        OtpVerification::create([
            'user_id' => $user->id,
            'otp_hash' => Hash::make($kodeOtp),
            'expires_at' => now()->addMinutes(10),
            'last_sent_at' => now(),
            'attempts' => 0,
        ]);

        $otpSender->send($user, $kodeOtp);

        return back()->with('success', 'Kode OTP baru telah dikirim ke email Anda.');
    }
}
