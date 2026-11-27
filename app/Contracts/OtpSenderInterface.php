<?php

namespace App\Contracts;

use App\Models\User;

interface OtpSenderInterface
{
    public function send(User $user, string $otpCode): void;
}
