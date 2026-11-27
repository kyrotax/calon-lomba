<?php

namespace Tests\Feature\Admin;

use App\Models\Competition;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CompetitionModerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_all_competition_statuses_paginated_20(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $vendor = User::factory()->create(['role' => 'vendor', 'organization_name' => 'HMIF']);

        for ($i = 0; $i < 22; $i++) {
            Competition::create([
                'user_id' => $vendor->id,
                'title' => "Lomba {$i}",
                'category' => 'UI/UX',
                'start_at' => now()->addDays(1),
                'deadline_at' => now()->addDays(10),
                'status' => $i % 2 === 0 ? 'published' : 'archived',
            ]);
        }

        $this->actingAs($admin)
            ->get('/admin/competitions')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Competitions/Index')
                ->has('daftarLomba.data', 20)
            );
    }

    public function test_admin_can_edit_and_archive_or_publish_competition(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $vendor = User::factory()->create(['role' => 'vendor']);
        $competition = Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Awal',
            'category' => 'Hackathon',
            'start_at' => now()->addDays(1),
            'deadline_at' => now()->addDays(5),
            'status' => 'published',
        ]);

        $this->actingAs($admin)
            ->put("/admin/competitions/{$competition->id}", [
                'judul' => 'Lomba Diperbarui',
                'kategori' => 'Data Science',
                'tautan_pendaftaran' => 'https://calo.id/daftar',
                'waktu_mulai' => '2026-12-01T08:00',
                'waktu_berakhir' => '2026-12-10T23:59',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('competitions', [
            'id' => $competition->id,
            'title' => 'Lomba Diperbarui',
            'category' => 'Data Science',
        ]);

        $this->actingAs($admin)
            ->patch("/admin/competitions/{$competition->id}/status", [
                'status' => 'archived',
            ])
            ->assertRedirect();

        $this->assertEquals('archived', $competition->fresh()->status);
    }

    public function test_soft_delete_requires_removed_reason_min_10_chars(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $competition = Competition::create([
            'title' => 'Lomba Spam',
            'category' => 'Bisnis',
            'deadline_at' => now()->addDays(5),
            'status' => 'published',
        ]);

        $this->actingAs($admin)
            ->delete("/admin/competitions/{$competition->id}", [
                'alasan_hapus' => 'pendek',
            ])
            ->assertSessionHasErrors('alasan_hapus');

        $this->actingAs($admin)
            ->delete("/admin/competitions/{$competition->id}", [
                'alasan_hapus' => 'Melanggar ketentuan penyelenggara resmi.',
            ])
            ->assertRedirect();

        $this->assertEquals('removed', $competition->fresh()->status);
    }

    public function test_restore_transitions_removed_to_archived_only(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $competition = Competition::create([
            'title' => 'Lomba Dihapus',
            'category' => 'Bisnis',
            'deadline_at' => now()->addDays(5),
            'status' => 'removed',
            'removed_reason' => 'Alasan uji coba penghapusan.',
            'removed_at' => now(),
        ]);

        $this->actingAs($admin)
            ->patch("/admin/competitions/{$competition->id}/restore")
            ->assertRedirect();

        $this->assertEquals('archived', $competition->fresh()->status);
        $this->assertNull($competition->fresh()->removed_reason);
    }
}
