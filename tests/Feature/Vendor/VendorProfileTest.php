<?php

namespace Tests\Feature\Vendor;

use App\Models\User;
use App\Models\VendorProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class VendorProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_unverified_vendor_is_redirected_to_otp(): void
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => null,
        ]);

        $this->actingAs($user)
            ->get('/vendor/profile')
            ->assertRedirect('/vendor/verify-otp');
    }

    public function test_vendor_can_update_profile_and_mark_complete(): void
    {
        Storage::fake('public');

        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => now(),
        ]);

        $response = $this->actingAs($user)->put('/vendor/profile', [
            'nama_organisasi' => 'Tech Community ID',
            'tipe_organisasi' => 'komunitas',
            'deskripsi' => 'Komunitas teknologi mahasiswa Indonesia.',
            'tautan_website' => 'https://techcommunity.id',
            'email_kontak' => 'halo@techcommunity.id',
            'telepon_kontak' => '+6281234567890',
            'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
        ]);

        $response->assertSessionHasNoErrors();
        $profile = VendorProfile::where('user_id', $user->id)->first();
        $this->assertNotNull($profile);
        $this->assertTrue($profile->is_profile_complete);
        Storage::disk('public')->assertExists($profile->logo_path);
    }

    public function test_vendor_profile_rejects_svg_logo_and_http_website(): void
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => now(),
        ]);

        $response = $this->actingAs($user)->put('/vendor/profile', [
            'nama_organisasi' => 'Tech Community ID',
            'tipe_organisasi' => 'komunitas',
            'deskripsi' => 'Deskripsi valid.',
            'tautan_website' => 'http://insecure.id',
            'email_kontak' => 'halo@techcommunity.id',
            'telepon_kontak' => '+6281234567890',
            'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
        ]);

        $response->assertSessionHasErrors(['tautan_website', 'logo']);
    }
}
