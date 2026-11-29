<?php

namespace Tests\Feature\Admin;

use App\Models\InformasiDosen;
use App\Models\User;
use Database\Seeders\InformasiDosenSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InformasiDosenSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_mengisi_semua_dosen_dari_mock_secara_idempoten(): void
    {
        $this->seed(InformasiDosenSeeder::class);
        $this->assertDatabaseCount('informasi_dosen', 6);

        $this->seed(InformasiDosenSeeder::class);
        $this->assertDatabaseCount('informasi_dosen', 6);

        $budi = InformasiDosen::where('nip', '198204152010121003')->first();
        $this->assertNotNull($budi);
        $this->assertSame('Dr. Budi Santoso, S.Kom., M.Cs.', $budi->nama);
        $this->assertSame(['Tech', 'Science'], $budi->kategori_lomba);
        $this->assertIsArray($budi->publikasi_terpilih);
        $this->assertCount(3, $budi->publikasi_terpilih);
        $this->assertArrayHasKey('judul', $budi->publikasi_terpilih[0]);
        $this->assertArrayHasKey('indeks_akreditasi', $budi->publikasi_terpilih[0]);
        $this->assertArrayHasKey('nama_jurnal', $budi->publikasi_terpilih[0]);
        $this->assertArrayHasKey('tahun', $budi->publikasi_terpilih[0]);
        $this->assertArrayHasKey('tautan_publikasi', $budi->publikasi_terpilih[0]);
    }

    public function test_dosen_ter_seed_tampil_di_admin_dan_student_dosen(): void
    {
        $this->seed(InformasiDosenSeeder::class);

        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($admin)
            ->get('/admin/dosen')
            ->assertOk()
            ->assertSee('Dr. Budi Santoso, S.Kom., M.Cs.')
            ->assertSee('Ir. Aditya Nugroho, M.T.');

        $this->actingAs($student)
            ->get('/student/dosen')
            ->assertOk()
            ->assertSee('Dr. Budi Santoso, S.Kom., M.Cs.');
    }
}
