<?php

namespace App\Services;

use App\Contracts\OtpSenderInterface;
use App\Mail\VendorOtpMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

class MailOtpSender implements OtpSenderInterface
{
    public function send(User $user, string $otpCode): void
    {
        Mail::to($user->email)->send(new VendorOtpMail($user, $otpCode));
    }
}
