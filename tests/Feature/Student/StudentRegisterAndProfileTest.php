<?php

namespace Tests\Feature\Student;

use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentRegisterAndProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_self_register_and_auto_login(): void
    {
        $response = $this->post('/register', [
            'nama' => 'Budi Santoso',
            'nim' => '2401234567',
            'prodi' => 'Teknik Informatika',
            'fakultas' => 'Fakultas Ilmu Komputer',
            'angkatan' => 2024,
            'email' => 'budi@student.ac.id',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect('/student');
        $this->assertAuthenticated();

        $user = User::where('email', 'budi@student.ac.id')->first();
        $this->assertNotNull($user);
        $this->assertSame('student', $user->role);
        $this->assertTrue($user->is_active);

        $this->assertDatabaseHas('student_profiles', [
            'user_id' => $user->id,
            'nim' => '2401234567',
            'prodi' => 'Teknik Informatika',
            'fakultas' => 'Fakultas Ilmu Komputer',
            'angkatan' => 2024,
        ]);
    }

    public function test_student_register_rejects_duplicate_email_and_nim(): void
    {
        $existingUser = User::factory()->create([
            'email' => 'existing@student.ac.id',
            'role' => 'student',
            'is_active' => true,
        ]);
        StudentProfile::create([
            'user_id' => $existingUser->id,
            'nim' => '2401234999',
            'prodi' => 'Sistem Informasi',
            'fakultas' => 'FILKOM',
            'angkatan' => 2024,
        ]);

        $response = $this->post('/register', [
            'nama' => 'Duplikat User',
            'nim' => '2401234999',
            'prodi' => 'Teknik Informatika',
            'email' => 'existing@student.ac.id',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors(['email', 'nim']);
        $this->assertGuest();
    }

    public function test_student_can_update_bio_skills_and_portfolio_links_and_academic_fields_are_readonly(): void
    {
        $user = User::factory()->create([
            'role' => 'student',
            'is_active' => true,
        ]);
        $profile = StudentProfile::create([
            'user_id' => $user->id,
            'nim' => '2401112223',
            'prodi' => 'Teknik Informatika',
            'fakultas' => 'FILKOM',
            'angkatan' => 2024,
        ]);

        $response = $this->actingAs($user)->patch('/student/profil', [
            'bio' => 'Mahasiswa aktif tertarik pada UI/UX dan Web Development.',
            'skills' => ['Laravel', 'React', 'Figma'],
            'portfolio_links' => ['https://github.com/budi', 'https://dribbble.com/budi'],
            // Attempt to mutate read-only academic fields (DEC-07)
            'nim' => '9999999999',
            'prodi' => 'Kedokteran',
            'fakultas' => 'FK',
            'angkatan' => 2020,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $profile->refresh();
        $this->assertSame('Mahasiswa aktif tertarik pada UI/UX dan Web Development.', $profile->bio);
        $this->assertSame(['Laravel', 'React', 'Figma'], $profile->skills);
        $this->assertSame(['https://github.com/budi', 'https://dribbble.com/budi'], $profile->portfolio_links);

        // Academic fields must remain unchanged
        $this->assertSame('2401112223', $profile->nim);
        $this->assertSame('Teknik Informatika', $profile->prodi);
        $this->assertSame('FILKOM', $profile->fakultas);
        $this->assertSame(2024, $profile->angkatan);
    }

    public function test_non_student_cannot_update_student_profile(): void
    {
        $this->patch('/student/profil', [
            'bio' => 'Attempt by guest',
        ])->assertRedirect('/login');

        $vendor = User::factory()->create([
            'role' => 'vendor',
            'is_active' => true,
        ]);

        $this->actingAs($vendor)
            ->patch('/student/profil', [
                'bio' => 'Attempt by vendor',
            ])
            ->assertForbidden();
    }
}
