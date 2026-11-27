<?php

namespace Tests\Feature\Admin;

use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_mahasiswa_with_profile(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/users', [
                'nama' => 'Budi Santoso',
                'email' => 'budi@student.ac.id',
                'peran' => 'mahasiswa',
                'no_hp' => '0812-3456-7890',
                'kata_sandi' => 'password123',
                'nim' => ' 2105551001 ',
                'prodi' => 'Teknologi Informasi',
                'fakultas' => 'Teknik',
                'angkatan' => 2021,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'email' => 'budi@student.ac.id',
            'role' => 'student',
            'phone' => '+6281234567890',
        ]);

        $this->assertDatabaseHas('student_profiles', [
            'nim' => '2105551001',
            'prodi' => 'Teknologi Informasi',
            'fakultas' => 'Teknik',
            'angkatan' => 2021,
        ]);
    }

    public function test_admin_cannot_create_dosen_role_while_disabled(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/users', [
                'nama' => 'Pak Dosen',
                'email' => 'dosen@univ.ac.id',
                'peran' => 'dosen',
                'kata_sandi' => 'password123',
            ])
            ->assertSessionHasErrors('peran');
    }

    public function test_admin_cannot_deactivate_self_or_last_active_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $this->actingAs($admin)
            ->patch("/admin/users/{$admin->id}/toggle-active")
            ->assertSessionHasErrors('status_aktif');

        $this->assertTrue($admin->fresh()->is_active);
    }

    public function test_duplicate_email_or_nim_or_no_hp_rejected_with_normalization(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $existing = User::factory()->create([
            'role' => 'student',
            'email' => 'lama@student.ac.id',
            'phone' => '+6281234567890',
        ]);
        StudentProfile::create([
            'user_id' => $existing->id,
            'nim' => '2105551002',
            'prodi' => 'TI',
            'fakultas' => 'Teknik',
            'angkatan' => 2021,
        ]);

        $this->actingAs($admin)
            ->post('/admin/users', [
                'nama' => 'Duplikat',
                'email' => 'lama@student.ac.id',
                'peran' => 'mahasiswa',
                'no_hp' => '+62 812-3456-7890',
                'kata_sandi' => 'password123',
                'nim' => ' 2105551002 ',
                'prodi' => 'TI',
                'fakultas' => 'Teknik',
                'angkatan' => 2021,
            ])
            ->assertSessionHasErrors(['email', 'no_hp', 'nim']);
    }

    public function test_admin_can_reset_password_and_filter_users_20_per_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $target = User::factory()->create(['role' => 'vendor']);
        User::factory()->count(22)->create(['role' => 'student']);

        $this->actingAs($admin)
            ->patch("/admin/users/{$target->id}/reset-password", [
                'kata_sandi' => 'newpassword123',
            ])
            ->assertRedirect();

        $this->assertTrue(Hash::check('newpassword123', $target->fresh()->password));

        $this->actingAs($admin)
            ->get('/admin/users')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Users/Index')
                ->has('pengguna.data', 20)
            );
    }
}
