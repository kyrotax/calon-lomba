<?php

namespace Tests\Feature\Admin;

use App\Models\InformasiDosen;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InformasiDosenCrudTest extends TestCase
{
    use RefreshDatabase;

    private function buatAdmin(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'is_active' => true,
        ]);
    }

    public function test_non_admin_ditolak_403_mengakses_informasi_dosen(): void
    {
        $mahasiswa = User::factory()->create([
            'role' => 'student',
            'is_active' => true,
        ]);

        $this->actingAs($mahasiswa)
            ->get('/admin/dosen')
            ->assertForbidden();

        $this->actingAs($mahasiswa)
            ->post('/admin/dosen', [])
            ->assertForbidden();
    }

    public function test_admin_dapat_melihat_dan_mencari_daftar_informasi_dosen(): void
    {
        $admin = $this->buatAdmin();

        InformasiDosen::create([
            'nip' => '198001012005011001',
            'nama' => 'Dr. Budi Santoso, M.Kom.',
            'jabatan_akademik' => 'Lektor Kepala',
            'program_studi' => 'Informatika',
            'fakultas' => 'Fakultas Ilmu Komputer',
            'email' => 'budi@dosen.ac.id',
        ]);

        InformasiDosen::create([
            'nip' => '198502022010012002',
            'nama' => 'Dr. Siti Aminah, M.T.',
            'jabatan_akademik' => 'Lektor',
            'program_studi' => 'Teknik Industri',
            'fakultas' => 'Fakultas Teknik',
            'email' => 'siti@dosen.ac.id',
        ]);

        $this->actingAs($admin)
            ->get('/admin/dosen?cari=Budi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Dosen/Index')
                ->has('daftar_dosen.data', 1)
                ->where('daftar_dosen.data.0.nama', 'Dr. Budi Santoso, M.Kom.')
            );
    }

    public function test_admin_dapat_menambah_informasi_dosen_dengan_foto_dan_publikasi(): void
    {
        Storage::fake('public');
        $admin = $this->buatAdmin();
        $foto = UploadedFile::fake()->image('dosen.jpg');

        $respon = $this->actingAs($admin)->post('/admin/dosen', [
            'nip' => '199001012015011003',
            'nama' => 'Dr. Andi Wijaya, M.Sc.',
            'jabatan_akademik' => 'Asisten Ahli',
            'program_studi' => 'Sistem Informasi',
            'fakultas' => 'Fakultas Ilmu Komputer',
            'lokasi_ruangan' => 'Gedung Fasilkom Lt. 2 · R.204',
            'pendidikan_terakhir' => 'S3 Ilmu Komputer',
            'foto' => $foto,
            'email' => 'andi@dosen.ac.id',
            'tautan_scholar' => 'https://scholar.google.com/citations?user=test',
            'jumlah_publikasi' => 12,
            'jumlah_scopus' => 5,
            'peringkat_sinta' => 'SINTA 2',
            'h_index' => 4,
            'fokus_riset' => 'Kecerdasan Buatan',
            'kategori_lomba' => ['Tech', 'Science'],
            'keahlian' => 'Machine Learning, Python',
            'publikasi_terpilih' => [
                [
                    'judul' => 'Optimasi Klasifikasi Citra',
                    'indeks_akreditasi' => 'Scopus Q1',
                    'nama_jurnal' => 'IEEE Access',
                    'tahun' => 2025,
                    'tautan_publikasi' => 'https://ieeexplore.ieee.org/document/12345',
                ],
            ],
        ]);

        $respon->assertRedirect();
        $this->assertDatabaseHas('informasi_dosen', [
            'nip' => '199001012015011003',
            'email' => 'andi@dosen.ac.id',
            'peringkat_sinta' => 'SINTA 2',
        ]);

        $dosen = InformasiDosen::where('nip', '199001012015011003')->firstOrFail();
        $this->assertNotNull($dosen->foto_path);
        Storage::disk('public')->assertExists($dosen->foto_path);
        $this->assertSame(['Tech', 'Science'], $dosen->kategori_lomba);
        $this->assertCount(1, $dosen->publikasi_terpilih);
    }

    public function test_validasi_gagal_jika_data_wajib_kosong_atau_duplikat(): void
    {
        $admin = $this->buatAdmin();

        InformasiDosen::create([
            'nip' => '198001012005011001',
            'nama' => 'Dr. Budi Santoso, M.Kom.',
            'program_studi' => 'Informatika',
            'fakultas' => 'Fakultas Ilmu Komputer',
            'email' => 'budi@dosen.ac.id',
        ]);

        $this->actingAs($admin)
            ->post('/admin/dosen', [
                'nip' => '198001012005011001',
                'nama' => '',
                'program_studi' => '',
                'fakultas' => '',
                'email' => 'budi@dosen.ac.id',
            ])
            ->assertSessionHasErrors(['nip', 'nama', 'program_studi', 'fakultas', 'email']);
    }

    public function test_admin_dapat_memperbarui_dan_menghapus_informasi_dosen(): void
    {
        $admin = $this->buatAdmin();

        $dosen = InformasiDosen::create([
            'nip' => '198101012006011001',
            'nama' => 'Dr. Rina Kusuma, M.T.',
            'program_studi' => 'Teknik Elektro',
            'fakultas' => 'Fakultas Teknik',
            'email' => 'rina@dosen.ac.id',
        ]);

        $this->actingAs($admin)
            ->put("/admin/dosen/{$dosen->id}", [
                'nip' => '198101012006011001',
                'nama' => 'Prof. Dr. Rina Kusuma, M.T.',
                'jabatan_akademik' => 'Guru Besar',
                'program_studi' => 'Teknik Elektro',
                'fakultas' => 'Fakultas Teknik',
                'email' => 'rina@dosen.ac.id',
                'jumlah_publikasi' => 30,
                'jumlah_scopus' => 15,
                'h_index' => 9,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('informasi_dosen', [
            'id' => $dosen->id,
            'nama' => 'Prof. Dr. Rina Kusuma, M.T.',
            'jabatan_akademik' => 'Guru Besar',
        ]);

        $this->actingAs($admin)
            ->delete("/admin/dosen/{$dosen->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('informasi_dosen', [
            'id' => $dosen->id,
        ]);
    }
}
