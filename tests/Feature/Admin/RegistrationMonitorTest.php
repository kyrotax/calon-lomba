<?php

namespace Tests\Feature\Admin;

use App\Models\Competition;
use App\Models\CompetitionRegistration;
use App\Models\Team;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RegistrationMonitorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_competition_registrations_with_member_snapshot(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $leader = User::factory()->create(['role' => 'student']);
        $team = Team::create([
            'name' => 'Tim Garuda',
            'team_code' => 'GRD-001',
            'leader_id' => $leader->id,
        ]);
        $competition = Competition::create([
            'title' => 'Gemastik UI/UX',
            'category' => 'UI/UX',
            'deadline_at' => now()->addDays(10),
            'status' => 'published',
        ]);
        CompetitionRegistration::create([
            'competition_id' => $competition->id,
            'team_id' => $team->id,
            'status' => 'registered',
            'member_snapshot' => [
                ['nama' => 'Budi', 'nim' => '2105551001', 'prodi' => 'TI'],
                ['nama' => 'Siti', 'nim' => '2105551002', 'prodi' => 'SI'],
            ],
        ]);

        $this->actingAs($admin)
            ->get('/admin/registrations')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Registrations/Index')
                ->has('daftarRegistrasi.data', 1)
                ->where('daftarRegistrasi.data.0.nama_tim', 'Tim Garuda')
                ->has('daftarRegistrasi.data.0.anggota_tim', 2)
            );
    }

    public function test_non_admin_cannot_access_registrations_monitor(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student)
            ->get('/admin/registrations')
            ->assertForbidden();
    }
}
