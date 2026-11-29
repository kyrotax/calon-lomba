<?php

namespace Tests\Feature\Student;

use App\Models\Competition;
use App\Models\User;
use App\Models\VendorProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VendorPublicProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_view_public_vendor_profile_with_active_competitions(): void
    {
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'otp_verified_at' => now(),
        ]);

        VendorProfile::create([
            'user_id' => $vendor->id,
            'organization_name' => 'CaLo Creative Lab',
            'organization_type' => 'Komunitas',
            'description' => 'Laboratorium kreatif untuk lomba mahasiswa.',
            'website_url' => 'https://calocreativelab.id',
            'contact_email' => 'hello@calocreativelab.id',
            'contact_phone' => '081234567890',
            'is_profile_complete' => true,
        ]);

        $activeComp = Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba UI/UX Nasional',
            'category' => 'UI/UX',
            'description' => 'Kompetisi desain antarmuka.',
            'registration_url' => 'https://calocreativelab.id/daftar',
            'min_team_size' => 1,
            'max_team_size' => 3,
            'requires_advisor' => false,
            'start_at' => now()->subDay(),
            'deadline_at' => now()->addDays(10),
        ]);
        $activeComp->forceFill(['status' => 'published'])->save();

        // Draft and expired competitions should not appear in active competitions
        Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Draft',
            'category' => 'Bisnis',
            'description' => 'Draft.',
            'registration_url' => 'https://calocreativelab.id/draft',
            'min_team_size' => 1,
            'max_team_size' => 2,
            'requires_advisor' => false,
            'start_at' => now()->subDay(),
            'deadline_at' => now()->addDays(5),
            'status' => 'draft',
        ]);

        Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Kadaluarsa',
            'category' => 'Bisnis',
            'description' => 'Expired.',
            'registration_url' => 'https://calocreativelab.id/expired',
            'min_team_size' => 1,
            'max_team_size' => 2,
            'requires_advisor' => false,
            'start_at' => now()->subDays(10),
            'deadline_at' => now()->subDay(),
            'status' => 'published',
        ]);

        $response = $this->get(route('student.vendor.profile', $vendor));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Student/Portal')
            ->where('initialView', 'vendorProfile')
            ->where('publicVendorProfile.user_id', $vendor->id)
            ->where('publicVendorProfile.organization_name', 'CaLo Creative Lab')
            ->where('publicVendorProfile.organization_type', 'Komunitas')
            ->where('publicVendorProfile.is_verified', true)
            ->has('publicVendorProfile.competitions', 1)
            ->where('publicVendorProfile.competitions.0.id', $activeComp->id)
            ->where('publicVendorProfile.competitions.0.title', 'Lomba UI/UX Nasional')
        );
    }

    public function test_non_vendor_user_returns_404(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $this->get(route('student.vendor.profile', $student))
            ->assertStatus(404);
    }
}
