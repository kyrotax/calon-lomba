<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VendorOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $otpCode,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Kode Verifikasi OTP Akun Vendor CaLo',
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: $this->buildHtml(),
        );
    }

    protected function buildHtml(): string
    {
        $nama = e($this->user->name);
        $kode = e($this->otpCode);

        return <<<HTML
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px;">
                <h2 style="color: #6D28D0; margin-top: 0;">Verifikasi Akun Vendor CaLo</h2>
                <p>Halo <strong>{$nama}</strong>,</p>
                <p>Gunakan kode OTP berikut untuk memverifikasi akun Vendor Anda. Kode ini berlaku selama <strong>10 menit</strong>:</p>
                <div style="background: #F5F3FF; border: 1px solid #DDD6FE; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #521BA6;">{$kode}</span>
                </div>
                <p style="font-size: 12px; color: #64748B;">Jangan bagikan kode ini kepada siapa pun.</p>
            </div>
        HTML;
    }
}
