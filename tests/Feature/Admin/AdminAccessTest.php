<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_dashboard(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');

        $mahasiswa = User::factory()->create(['role' => 'student']);
        $this->actingAs($mahasiswa)->get('/admin/dashboard')->assertForbidden();

        $vendor = User::factory()->create(['role' => 'vendor']);
        $this->actingAs($vendor)->get('/admin/dashboard')->assertForbidden();
    }

    public function test_admin_can_view_dashboard_with_stats(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('statistik', fn (Assert $stats) => $stats
                    ->hasAll([
                        'total_mahasiswa',
                        'vendor_terverifikasi',
                        'vendor_belum_otp',
                        'lomba_tayang',
                        'lomba_arsip',
                        'total_pendaftaran',
                    ])
                    ->missing('dosen')
                    ->missing('advisor')
                )
            );
    }
}
