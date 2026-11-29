<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\VendorProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentPortalAuthSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_vendor_receives_vendor_profile_and_auth_user_on_student_catalog_and_profile(): void
    {
        $vendor = User::factory()->create([
            'name' => 'Vendor Org Account',
            'email' => 'vendor@example.com',
            'role' => 'vendor',
            'email_verified_at' => now(),
        ]);

        VendorProfile::create([
            'user_id' => $vendor->id,
            'organization_name' => 'Himpunan Informatika',
            'organization_type' => 'Organisasi Mahasiswa',
            'description' => 'Penyelenggara lomba IT nasional.',
            'website_url' => 'https://himtif.example.com',
            'contact_email' => 'contact@himtif.example.com',
            'contact_phone' => '081234567890',
            'logo_path' => 'vendor-logos/logo.png',
            'is_profile_complete' => true,
        ]);

        foreach (['/student', '/student/profil'] as $url) {
            $this->actingAs($vendor)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Student/Portal')
                    ->where('auth.user.id', $vendor->id)
                    ->where('auth.user.role', 'vendor')
                    ->where('auth.user.email', 'vendor@example.com')
                    ->where('vendorProfile.organization_name', 'Himpunan Informatika')
                    ->where('vendorProfile.organization_type', 'Organisasi Mahasiswa')
                    ->where('vendorProfile.contact_email', 'contact@himtif.example.com')
                    ->where('vendorProfile.contact_phone', '081234567890')
                    ->where('vendorProfile.website_url', 'https://himtif.example.com')
                    ->where('vendorProfile.logo_path', 'vendor-logos/logo.png')
                    ->where('vendorProfile.is_profile_complete', true)
                    ->where('vendorProfile.is_verified', true)
                );
        }
    }

    public function test_guest_and_student_do_not_receive_vendor_profile(): void
    {
        $this->get('/student')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Portal')
                ->where('auth.user', null)
                ->where('vendorProfile', null)
            );

        $student = User::factory()->create([
            'role' => 'student',
        ]);

        $this->actingAs($student)
            ->get('/student/profil')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Portal')
                ->where('auth.user.id', $student->id)
                ->where('auth.user.role', 'student')
                ->where('vendorProfile', null)
            );
    }
}
