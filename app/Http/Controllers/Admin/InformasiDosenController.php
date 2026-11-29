<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\InformasiDosen;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InformasiDosenController extends Controller
{
    public function index(Request $request): Response
    {
        $cari = trim($request->string('cari')->toString());
        $fakultas = trim($request->string('fakultas')->toString());
        $jabatan = trim($request->string('jabatan_akademik')->toString());
        $perHalaman = (int) $request->input('per_halaman', 10);
        if (! in_array($perHalaman, [5, 10, 20, 25, 50], true)) {
            $perHalaman = 10;
        }

        $query = InformasiDosen::query();

        if ($cari !== '') {
            $query->where(function ($q) use ($cari) {
                $q->where('nama', 'like', "%{$cari}%")
                    ->orWhere('nip', 'like', "%{$cari}%")
                    ->orWhere('email', 'like', "%{$cari}%")
                    ->orWhere('program_studi', 'like', "%{$cari}%")
                    ->orWhere('fakultas', 'like', "%{$cari}%")
                    ->orWhere('fokus_riset', 'like', "%{$cari}%")
                    ->orWhere('keahlian', 'like', "%{$cari}%");
            });
        }

        if ($fakultas !== '' && $fakultas !== 'semua') {
            $query->where('fakultas', $fakultas);
        }

        if ($jabatan !== '' && $jabatan !== 'semua') {
            $query->where('jabatan_akademik', $jabatan);
        }

        $daftarDosen = $query->latest()
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (InformasiDosen $dosen) => [
                'id' => $dosen->id,
                'nip' => $dosen->nip,
                'nama' => $dosen->nama,
                'jabatan_akademik' => $dosen->jabatan_akademik,
                'program_studi' => $dosen->program_studi,
                'fakultas' => $dosen->fakultas,
                'lokasi_ruangan' => $dosen->lokasi_ruangan,
                'pendidikan_terakhir' => $dosen->pendidikan_terakhir,
                'foto_path' => $dosen->foto_path,
                'foto_url' => $dosen->foto_path ? Storage::disk('public')->url($dosen->foto_path) : null,
                'email' => $dosen->email,
                'tautan_scholar' => $dosen->tautan_scholar,
                'tautan_sinta' => $dosen->tautan_sinta,
                'tautan_linkedin' => $dosen->tautan_linkedin,
                'jumlah_publikasi' => $dosen->jumlah_publikasi,
                'jumlah_scopus' => $dosen->jumlah_scopus,
                'peringkat_sinta' => $dosen->peringkat_sinta,
                'h_index' => $dosen->h_index,
                'fokus_riset' => $dosen->fokus_riset,
                'kategori_lomba' => $dosen->kategori_lomba ?? [],
                'keahlian' => $dosen->keahlian,
                'publikasi_terpilih' => $dosen->publikasi_terpilih ?? [],
            ]);

        $opsiFakultas = InformasiDosen::query()
            ->select('fakultas')
            ->distinct()
            ->orderBy('fakultas')
            ->pluck('fakultas')
            ->values();

        return Inertia::render('Admin/Dosen/Index', [
            'daftar_dosen' => $daftarDosen,
            'filter' => [
                'cari' => $cari,
                'fakultas' => $fakultas ?: 'semua',
                'jabatan_akademik' => $jabatan ?: 'semua',
                'per_halaman' => $perHalaman,
            ],
            'opsi_fakultas' => $opsiFakultas,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $dataTervalidasi = $this->validasiData($request);

        if ($request->hasFile('foto')) {
            $dataTervalidasi['foto_path'] = $request->file('foto')->store('dosen', 'public');
        }
        unset($dataTervalidasi['foto']);

        InformasiDosen::create($dataTervalidasi);

        return redirect()->back()->with('success', 'Data informasi dosen berhasil ditambahkan.');
    }

    public function update(Request $request, InformasiDosen $informasiDosen): RedirectResponse
    {
        $dataTervalidasi = $this->validasiData($request, $informasiDosen->id);

        if ($request->hasFile('foto')) {
            if ($informasiDosen->foto_path && Storage::disk('public')->exists($informasiDosen->foto_path)) {
                Storage::disk('public')->delete($informasiDosen->foto_path);
            }
            $dataTervalidasi['foto_path'] = $request->file('foto')->store('dosen', 'public');
        }
        unset($dataTervalidasi['foto']);

        $informasiDosen->update($dataTervalidasi);

        return redirect()->back()->with('success', 'Data informasi dosen berhasil diperbarui.');
    }

    public function destroy(InformasiDosen $informasiDosen): RedirectResponse
    {
        if ($informasiDosen->foto_path && Storage::disk('public')->exists($informasiDosen->foto_path)) {
            Storage::disk('public')->delete($informasiDosen->foto_path);
        }

        $informasiDosen->delete();

        return redirect()->back()->with('success', 'Data informasi dosen berhasil dihapus.');
    }

    private function validasiData(Request $request, ?int $abaikanId = null): array
    {
        $tervalidasi = $request->validate([
            'nip' => ['required', 'string', 'max:50', Rule::unique('informasi_dosen', 'nip')->ignore($abaikanId)],
            'nama' => ['required', 'string', 'max:255'],
            'jabatan_akademik' => ['nullable', 'string', 'max:100'],
            'program_studi' => ['required', 'string', 'max:150'],
            'fakultas' => ['required', 'string', 'max:150'],
            'lokasi_ruangan' => ['nullable', 'string', 'max:255'],
            'pendidikan_terakhir' => ['nullable', 'string', 'max:100'],
            'foto' => ['nullable', 'image', 'max:2048'],
            'email' => ['required', 'email', 'max:255', Rule::unique('informasi_dosen', 'email')->ignore($abaikanId)],
            'tautan_scholar' => ['nullable', 'url', 'max:255'],
            'tautan_sinta' => ['nullable', 'url', 'max:255'],
            'tautan_linkedin' => ['nullable', 'url', 'max:255'],
            'jumlah_publikasi' => ['nullable', 'integer', 'min:0'],
            'jumlah_scopus' => ['nullable', 'integer', 'min:0'],
            'peringkat_sinta' => ['nullable', 'string', 'max:50'],
            'h_index' => ['nullable', 'integer', 'min:0'],
            'fokus_riset' => ['nullable', 'string'],
            'kategori_lomba' => ['nullable', 'array'],
            'kategori_lomba.*' => ['string', 'max:50'],
            'keahlian' => ['nullable', 'string'],
            'publikasi_terpilih' => ['nullable', 'array'],
            'publikasi_terpilih.*.judul' => ['required_with:publikasi_terpilih', 'string', 'max:500'],
            'publikasi_terpilih.*.indeks_akreditasi' => ['required_with:publikasi_terpilih', 'string', 'max:100'],
            'publikasi_terpilih.*.nama_jurnal' => ['required_with:publikasi_terpilih', 'string', 'max:255'],
            'publikasi_terpilih.*.tahun' => ['required_with:publikasi_terpilih', 'integer', 'min:1950', 'max:2100'],
            'publikasi_terpilih.*.tautan_publikasi' => ['nullable', 'url', 'max:500'],
        ]);

        $tervalidasi['jumlah_publikasi'] = $tervalidasi['jumlah_publikasi'] ?? 0;
        $tervalidasi['jumlah_scopus'] = $tervalidasi['jumlah_scopus'] ?? 0;
        $tervalidasi['h_index'] = $tervalidasi['h_index'] ?? 0;
        $tervalidasi['kategori_lomba'] = $tervalidasi['kategori_lomba'] ?? [];
        $tervalidasi['publikasi_terpilih'] = $tervalidasi['publikasi_terpilih'] ?? [];

        return $tervalidasi;
    }
}
