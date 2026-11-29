<?php

namespace Tests\Feature\Student;

use App\Models\Competition;
use App\Models\CompetitionBookmark;
use App\Models\InformasiDosen;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentPortalDatabaseTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_dosen_loads_lecturers_from_informasi_dosen(): void
    {
        InformasiDosen::create([
            'nip' => '198001012010121001',
            'nama' => 'Dr. Budi Santoso',
            'jabatan_akademik' => 'Lektor Kepala',
            'program_studi' => 'Teknik Informatika',
            'fakultas' => 'FTEIC',
            'lokasi_ruangan' => 'Gedung B Lt. 3',
            'pendidikan_terakhir' => 'S3 Ilmu Komputer',
            'email' => 'budi@example.ac.id',
            'jumlah_publikasi' => 25,
            'jumlah_scopus' => 12,
            'peringkat_sinta' => 'SINTA 2',
            'h_index' => 6,
            'fokus_riset' => 'Kecerdasan Buatan',
            'kategori_lomba' => ['AI / Data', 'Web / App'],
            'keahlian' => 'Machine Learning, NLP',
            'publikasi_terpilih' => [
                ['title' => 'AI Paper', 'indexBadge' => 'Scopus Q1', 'venue' => 'IEEE', 'year' => '2025'],
            ],
        ]);

        $response = $this->get(route('student.dosen'));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Student/Portal')
            ->where('initialView', 'dosen')
            ->has('lecturers', 1)
            ->where('lecturers.0.nama', 'Dr. Budi Santoso')
            ->where('lecturers.0.nip', '198001012010121001')
            ->where('lecturers.0.kategori_lomba', ['AI / Data', 'Web / App'])
        );
    }

    public function test_student_catalog_and_detail_only_show_published_and_non_expired_competitions(): void
    {
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'organization_name' => 'Himpunan Informatika',
        ]);

        $activePublished = Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Aktif Published',
            'category' => 'Web / App',
            'description' => 'Deskripsi lomba aktif',
            'registration_url' => 'https://example.com/register',
            'min_team_size' => 1,
            'max_team_size' => 3,
            'requires_advisor' => false,
            'start_at' => now()->subDay(),
            'deadline_at' => now()->addDays(5),
            'status' => 'published',
        ]);

        Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Draft',
            'category' => 'UI / UX',
            'description' => 'Draft',
            'registration_url' => 'https://example.com/draft',
            'min_team_size' => 1,
            'max_team_size' => 3,
            'requires_advisor' => false,
            'start_at' => now()->subDay(),
            'deadline_at' => now()->addDays(5),
            'status' => 'draft',
        ]);

        Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Expired',
            'category' => 'AI / Data',
            'description' => 'Expired',
            'registration_url' => 'https://example.com/expired',
            'min_team_size' => 1,
            'max_team_size' => 3,
            'requires_advisor' => false,
            'start_at' => now()->subDays(10),
            'deadline_at' => now()->subDay(),
            'status' => 'published',
        ]);

        $this->get(route('student.catalog'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Portal')
                ->where('initialView', 'catalog')
                ->has('competitions', 1)
                ->where('competitions.0.id', $activePublished->id)
                ->where('competitions.0.title', 'Lomba Aktif Published')
                ->where('competitions.0.org', 'Himpunan Informatika')
            );

        $this->get(route('student.detail', ['id' => $activePublished->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Portal')
                ->where('initialView', 'detail')
                ->where('initialCompId', $activePublished->id)
                ->has('competitions', 1)
            );
    }

    public function test_authenticated_user_can_toggle_bookmark_and_guest_is_redirected(): void
    {
        $vendor = User::factory()->create(['role' => 'vendor']);
        $student = User::factory()->create(['role' => 'student']);

        $competition = Competition::create([
            'user_id' => $vendor->id,
            'title' => 'Lomba Bookmark Test',
            'category' => 'Cyber',
            'description' => 'Deskripsi',
            'registration_url' => 'https://example.com/cyber',
            'min_team_size' => 2,
            'max_team_size' => 4,
            'requires_advisor' => true,
            'start_at' => now()->subDay(),
            'deadline_at' => now()->addDays(7),
            'status' => 'published',
        ]);

        $this->post(route('student.bookmark.toggle', $competition))
            ->assertRedirect(route('login'));

        $this->actingAs($student)
            ->post(route('student.bookmark.toggle', $competition))
            ->assertRedirect();

        $this->assertDatabaseHas('competition_bookmarks', [
            'user_id' => $student->id,
            'competition_id' => $competition->id,
        ]);

        $this->actingAs($student)
            ->post(route('student.bookmark.toggle', $competition))
            ->assertRedirect();

        $this->assertDatabaseMissing('competition_bookmarks', [
            'user_id' => $student->id,
            'competition_id' => $competition->id,
        ]);
    }
}
