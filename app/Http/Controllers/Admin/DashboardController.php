<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\CompetitionRegistration;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $statistik = [
            'total_mahasiswa' => User::where('role', 'student')->count(),
            'vendor_terverifikasi' => User::where('role', 'vendor')->whereNotNull('otp_verified_at')->count(),
            'vendor_belum_otp' => User::where('role', 'vendor')->whereNull('otp_verified_at')->count(),
            'lomba_tayang' => Competition::where('status', 'published')->count(),
            'lomba_arsip' => Competition::where('status', 'archived')->count(),
            'total_pendaftaran' => CompetitionRegistration::count(),
        ];

        $lombaTerbaru = Competition::with('vendor:id,name,organization_name')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn (Competition $c) => [
                'id' => $c->id,
                'judul' => $c->title,
                'kategori' => $c->category,
                'status' => $c->status,
                'penyelenggara' => $c->vendor?->organization_name ?? $c->vendor?->name ?? 'Penyelenggara',
                'tanggal_mulai_label' => $c->start_at ? $c->start_at->timezone('Asia/Jakarta')->format('d M Y') : '-',
                'waktu_mulai_jam_label' => $c->start_at ? $c->start_at->timezone('Asia/Jakarta')->format('H:i') . ' WIB' : '-',
                'tanggal_akhir_label' => $c->deadline_at ? $c->deadline_at->timezone('Asia/Jakarta')->format('d M Y') : '-',
                'waktu_akhir_jam_label' => $c->deadline_at ? $c->deadline_at->timezone('Asia/Jakarta')->format('H:i') . ' WIB' : '-',
                'waktu_berakhir' => $c->deadline_at?->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB',
            ]);

        return Inertia::render('Admin/Dashboard', [
            'statistik' => $statistik,
            'lombaTerbaru' => $lombaTerbaru,
        ]);
    }
}
