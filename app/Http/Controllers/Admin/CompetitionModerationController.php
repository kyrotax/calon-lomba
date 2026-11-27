<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModerateCompetitionRequest;
use App\Models\Competition;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CompetitionModerationController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString() ?: 'semua';
        if (! in_array($status, ['semua', 'published', 'archived', 'removed'], true)) {
            $status = 'semua';
        }

        $kategori = trim($request->string('kategori')->toString());
        $cari = trim($request->string('cari')->toString());
        $perHalaman = (int) $request->input('per_halaman', 20);
        if (! in_array($perHalaman, [5, 10, 20, 25, 50], true)) {
            $perHalaman = 20;
        }

        $query = Competition::with('vendor:id,name,organization_name');

        if ($status !== 'semua') {
            $query->where('status', $status);
        }

        if ($kategori !== '') {
            $query->where('category', $kategori);
        }

        if ($cari !== '') {
            $query->where(function ($q) use ($cari) {
                $q->where('title', 'like', "%{$cari}%")
                    ->orWhere('category', 'like', "%{$cari}%")
                    ->orWhereHas('vendor', function ($vq) use ($cari) {
                        $vq->where('organization_name', 'like', "%{$cari}%")
                            ->orWhere('name', 'like', "%{$cari}%");
                    });
            });
        }

        $daftarLomba = $query->latest()
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (Competition $c) => [
                'id' => $c->id,
                'judul' => $c->title,
                'kategori' => $c->category,
                'tautan_pendaftaran' => $c->registration_url,
                'penyelenggara' => $c->vendor?->organization_name ?? $c->vendor?->name ?? 'Penyelenggara',
                'waktu_mulai' => $c->start_at?->timezone('Asia/Jakarta')->format('Y-m-d\TH:i'),
                'waktu_mulai_label' => $c->start_at ? $c->start_at->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB' : '-',
                'tanggal_mulai_label' => $c->start_at ? $c->start_at->timezone('Asia/Jakarta')->format('d M Y') : '-',
                'waktu_mulai_jam_label' => $c->start_at ? $c->start_at->timezone('Asia/Jakarta')->format('H:i') . ' WIB' : '-',
                'waktu_berakhir' => $c->deadline_at?->timezone('Asia/Jakarta')->format('Y-m-d\TH:i'),
                'waktu_berakhir_label' => $c->deadline_at?->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB',
                'tanggal_akhir_label' => $c->deadline_at ? $c->deadline_at->timezone('Asia/Jakarta')->format('d M Y') : '-',
                'waktu_akhir_jam_label' => $c->deadline_at ? $c->deadline_at->timezone('Asia/Jakarta')->format('H:i') . ' WIB' : '-',
                'status' => $c->status,
                'alasan_hapus' => $c->removed_reason,
            ]);

        return Inertia::render('Admin/Competitions/Index', [
            'daftarLomba' => $daftarLomba,
            'filter' => [
                'status' => $status,
                'kategori' => $kategori,
                'cari' => $cari,
                'per_halaman' => $perHalaman,
            ],
        ]);
    }

    public function update(ModerateCompetitionRequest $request, Competition $competition): RedirectResponse
    {
        $data = $request->validated();

        $competition->update([
            'title' => $data['judul'],
            'category' => $data['kategori'],
            'registration_url' => $data['tautan_pendaftaran'] ?? null,
            'start_at' => ! empty($data['waktu_mulai'])
                ? Carbon::parse($data['waktu_mulai'], 'Asia/Jakarta')->utc()
                : $competition->start_at,
            'deadline_at' => Carbon::parse($data['waktu_berakhir'], 'Asia/Jakarta')->utc(),
        ]);

        return back()->with('success', 'Data lomba berhasil diperbarui.');
    }

    public function updateStatus(Request $request, Competition $competition): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(['published', 'archived'])],
        ]);

        if ($competition->status === 'removed') {
            throw ValidationException::withMessages([
                'status' => 'Lomba yang sudah dihapus harus dipulihkan ke arsip terlebih dahulu.',
            ]);
        }

        $competition->update(['status' => $validated['status']]);

        return back()->with('success', 'Status lomba berhasil diperbarui.');
    }

    public function destroy(Request $request, Competition $competition): RedirectResponse
    {
        $validated = $request->validate([
            'alasan_hapus' => ['required', 'string', 'min:10', 'max:1000'],
        ], [
            'alasan_hapus.required' => 'Alasan penghapusan wajib diisi.',
            'alasan_hapus.min' => 'Alasan penghapusan minimal 10 karakter.',
        ]);

        $competition->update([
            'status' => 'removed',
            'removed_reason' => $validated['alasan_hapus'],
            'removed_at' => now(),
        ]);

        return back()->with('success', 'Lomba berhasil dihapus (soft delete).');
    }

    public function restore(Competition $competition): RedirectResponse
    {
        if ($competition->status !== 'removed') {
            throw ValidationException::withMessages([
                'status' => 'Hanya lomba berstatus dihapus yang dapat dipulihkan.',
            ]);
        }

        $competition->update([
            'status' => 'archived',
            'removed_reason' => null,
            'removed_at' => null,
        ]);

        return back()->with('success', 'Lomba berhasil dipulihkan ke status arsip.');
    }
}
