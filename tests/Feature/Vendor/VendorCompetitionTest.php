<?php

namespace Tests\Feature\Vendor;

use App\Models\Competition;
use App\Models\User;
use App\Models\VendorProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VendorCompetitionTest extends TestCase
{
    use RefreshDatabase;

    private function createCompleteVendor(): User
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => now(),
            'organization_name' => 'Himpunan Teknologi',
        ]);

        VendorProfile::create([
            'user_id' => $user->id,
            'organization_name' => 'Himpunan Teknologi',
            'organization_type' => 'himpunan',
            'description' => 'Penyelenggara lomba IT.',
            'contact_email' => $user->email,
            'contact_phone' => '+6281234567890',
            'is_profile_complete' => true,
        ]);

        return $user;
    }

    public function test_incomplete_vendor_cannot_access_competitions(): void
    {
        $user = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => now(),
        ]);

        $this->actingAs($user)
            ->get('/vendor/competitions')
            ->assertRedirect('/vendor/profile');
    }

    public function test_vendor_can_create_competition_with_4_schedule_inputs_and_no_advisor(): void
    {
        $vendor = $this->createCompleteVendor();

        $response = $this->actingAs($vendor)->post('/vendor/competitions', [
            'judul' => 'Hackathon Nasional 2026',
            'kategori' => 'Teknologi & IT',
            'deskripsi' => 'Lomba pengembangan aplikasi inovatif.',
            'tautan_pendaftaran' => 'https://hackathon.id/daftar',
            'tanggal_mulai' => now()->addDays(2)->format('Y-m-d'),
            'waktu_mulai' => '09:00',
            'tanggal_akhir' => now()->addDays(10)->format('Y-m-d'),
            'waktu_akhir' => '23:59',
            'min_anggota' => 2,
            'max_anggota' => 4,
            'status' => 'published',
        ]);

        $response->assertSessionHasNoErrors();

        $competition = Competition::where('title', 'Hackathon Nasional 2026')->first();
        $this->assertNotNull($competition);
        $this->assertFalse($competition->requires_advisor);
        $this->assertEquals(2, $competition->min_team_size);
        $this->assertEquals(4, $competition->max_team_size);
    }

    public function test_vendor_cannot_update_another_vendors_competition(): void
    {
        $vendorA = $this->createCompleteVendor();
        $vendorB = $this->createCompleteVendor();

        $competition = Competition::create([
            'user_id' => $vendorA->id,
            'title' => 'Lomba Vendor A',
            'category' => 'Teknologi & IT',
            'description' => 'Deskripsi',
            'registration_url' => 'https://lomba-a.id',
            'start_at' => now()->addDay(),
            'deadline_at' => now()->addDays(5),
            'status' => 'published',
        ]);

        $this->actingAs($vendorB)
            ->patch("/vendor/competitions/{$competition->id}/status", ['status' => 'archived'])
            ->assertForbidden();
    }
}
