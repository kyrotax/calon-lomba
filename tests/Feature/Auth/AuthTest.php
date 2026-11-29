<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_page_renders_auth_login_component(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/Login'));
    }

    public function test_admin_redirects_to_admin_dashboard_after_login(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $admin->email,
            'kata_sandi' => 'password123',
        ])->assertRedirect('/admin/dashboard');

        $this->assertAuthenticatedAs($admin);
    }

    public function test_non_admin_redirects_to_home_after_login(): void
    {
        $student = User::factory()->create([
            'role' => 'student',
            'is_active' => true,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $student->email,
            'kata_sandi' => 'password123',
        ])->assertRedirect('/student');

        $this->assertAuthenticatedAs($student);
    }

    public function test_inactive_user_is_rejected_with_br_auth_03_message(): void
    {
        $user = User::factory()->create([
            'role' => 'admin',
            'is_active' => false,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $user->email,
            'kata_sandi' => 'password123',
        ])->assertSessionHasErrors([
            'email' => 'Akun tidak aktif, hubungi Admin',
        ]);

        $this->assertGuest();
    }

    public function test_invalid_credentials_return_uniform_error_message(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $user->email,
            'kata_sandi' => 'salah',
        ])->assertSessionHasErrors([
            'email' => 'Email atau kata sandi salah.',
        ]);

        $this->post('/login', [
            'email' => 'tidakada@calo.id',
            'kata_sandi' => 'salah',
        ])->assertSessionHasErrors([
            'email' => 'Email atau kata sandi salah.',
        ]);
    }

    public function test_rate_limit_5_attempts_returns_429(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('password123'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', [
                'email' => $user->email,
                'kata_sandi' => 'salah',
            ])->assertSessionHasErrors('email');
        }

        $this->post('/login', [
            'email' => $user->email,
            'kata_sandi' => 'salah',
        ])->assertStatus(429);
    }

    public function test_vendor_redirects_to_vendor_competitions_after_login(): void
    {
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'is_active' => true,
            'password' => Hash::make('password123'),
        ]);

        $this->post('/login', [
            'email' => $vendor->email,
            'kata_sandi' => 'password123',
        ])->assertRedirect('/vendor/competitions');

        $this->assertAuthenticatedAs($vendor);
    }

    public function test_authenticated_admin_and_vendor_visiting_guest_auth_routes_redirect_to_dashboard(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $vendor = User::factory()->create(['role' => 'vendor']);

        $this->actingAs($admin)->get('/login')->assertRedirect('/admin/dashboard');
        $this->actingAs($vendor)->get('/login')->assertRedirect('/vendor/competitions');
        $this->actingAs($vendor)->get('/vendor/register')->assertRedirect('/vendor/competitions');
    }

    public function test_authenticated_user_can_logout(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/logout')
            ->assertRedirect('/login')
            ->assertSessionHas('success', 'Berhasil keluar dari akun.');

        $this->assertGuest();

        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('flash.success', 'Berhasil keluar dari akun.')
            );
    }
}
