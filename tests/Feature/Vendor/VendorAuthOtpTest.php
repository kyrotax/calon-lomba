<?php

namespace Tests\Feature\Vendor;

use App\Mail\VendorOtpMail;
use App\Models\OtpVerification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class VendorAuthOtpTest extends TestCase
{
    use RefreshDatabase;

    public function test_vendor_can_register_and_receive_otp_email(): void
    {
        Mail::fake();

        $response = $this->post('/vendor/register', [
            'nama' => 'Budi Santoso',
            'nama_organisasi' => 'Himpunan Informatika',
            'email' => 'vendor@himti.id',
            'telepon' => '+6281234567890',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect('/vendor/verify-otp');

        $user = User::where('email', 'vendor@himti.id')->first();
        $this->assertNotNull($user);
        $this->assertEquals('vendor', $user->role);
        $this->assertNull($user->otp_verified_at);

        Mail::assertSent(VendorOtpMail::class, function (VendorOtpMail $mail) use ($user) {
            return $mail->hasTo($user->email) && strlen($mail->otpCode) === 6;
        });
    }

    public function test_vendor_registration_rejects_non_e164_phone(): void
    {
        $response = $this->post('/vendor/register', [
            'nama' => 'Budi Santoso',
            'nama_organisasi' => 'Himpunan Informatika',
            'email' => 'vendor2@himti.id',
            'telepon' => '081234567890',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors('telepon');
    }

    public function test_vendor_can_verify_valid_otp_and_is_redirected_to_profile(): void
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => null,
        ]);

        OtpVerification::create([
            'user_id' => $user->id,
            'otp_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'last_sent_at' => now(),
        ]);

        $response = $this->actingAs($user)->post('/vendor/verify-otp', [
            'kode_otp' => '123456',
        ]);

        $response->assertRedirect('/vendor/profile');
        $this->assertNotNull($user->fresh()->otp_verified_at);
    }

    public function test_vendor_resend_otp_enforces_60_second_cooldown_with_429(): void
    {
        Mail::fake();

        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => null,
        ]);

        OtpVerification::create([
            'user_id' => $user->id,
            'otp_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'last_sent_at' => now()->subSeconds(10),
        ]);

        $response = $this->actingAs($user)->post('/vendor/resend-otp');
        $response->assertStatus(429);
    }
}
