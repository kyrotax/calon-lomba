<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CompetitionRegistration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationMonitorController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString() ?: 'semua';
        if (! in_array($status, ['semua', 'registered', 'cancelled'], true)) {
            $status = 'semua';
        }

        $cari = trim($request->string('cari')->toString());
        $perHalaman = (int) $request->input('per_halaman', 20);
        if (! in_array($perHalaman, [5, 10, 20, 25, 50], true)) {
            $perHalaman = 20;
        }

        $query = CompetitionRegistration::with([
            'team:id,name,team_code',
            'competition:id,title,category',
        ]);

        if ($status !== 'semua') {
            $query->where('status', $status);
        }

        if ($cari !== '') {
            $query->where(function ($q) use ($cari) {
                $q->whereHas('team', function ($tq) use ($cari) {
                    $tq->where('name', 'like', "%{$cari}%")
                        ->orWhere('team_code', 'like', "%{$cari}%");
                })->orWhereHas('competition', function ($cq) use ($cari) {
                    $cq->where('title', 'like', "%{$cari}%");
                });
            });
        }

        $daftarRegistrasi = $query->latest()
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (CompetitionRegistration $reg) => [
                'id' => $reg->id,
                'nama_tim' => $reg->team?->name ?? '-',
                'kode_tim' => $reg->team?->team_code ?? '-',
                'judul_lomba' => $reg->competition?->title ?? '-',
                'kategori_lomba' => $reg->competition?->category ?? '-',
                'status' => $reg->status,
                'anggota_tim' => $reg->member_snapshot ?? [],
                'waktu_daftar' => $reg->created_at?->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB',
            ]);

        return Inertia::render('Admin/Registrations/Index', [
            'daftarRegistrasi' => $daftarRegistrasi,
            'filter' => [
                'status' => $status,
                'cari' => $cari,
                'per_halaman' => $perHalaman,
            ],
        ]);
    }
}
