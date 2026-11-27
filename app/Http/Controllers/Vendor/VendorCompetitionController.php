<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use Carbon\Carbon;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class VendorCompetitionController extends Controller
{
    use AuthorizesRequests;

    public const KATEGORI_LIST = [
        'Teknologi & IT',
        'UI/UX & Desain',
        'Bisnis & Kewirausahaan',
        'Karya Tulis & Riset',
        'Lainnya',
    ];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $status = $request->query('status', 'semua');
        $cari = trim((string) $request->query('cari', ''));

        $query = Competition::query()
            ->where('user_id', $user->id)
            ->where('status', '!=', 'removed')
            ->withCount('registrations')
            ->latest();

        if (in_array($status, ['published', 'archived'], true)) {
            $query->where('status', $status);
        }

        if ($cari !== '') {
            $query->where(function ($q) use ($cari) {
                $q->where('title', 'like', "%{$cari}%")
                    ->orWhere('category', 'like', "%{$cari}%");
            });
        }

        $daftarLomba = $query->paginate(12)
            ->withQueryString()
            ->through(function (Competition $c) {
                $startWib = $c->start_at?->timezone('Asia/Jakarta');
                $endWib = $c->deadline_at?->timezone('Asia/Jakarta');

                return [
                    'id' => $c->id,
                    'judul' => $c->title,
                    'kategori' => $c->category,
                    'deskripsi' => $c->description,
                    'tautan_pendaftaran' => $c->registration_url,
                    'poster_url' => $c->poster_path ? Storage::disk('public')->url($c->poster_path) : null,
                    'min_anggota' => $c->min_anggota ?? $c->min_team_size ?? 1,
                    'max_anggota' => $c->max_team_size ?? 3,
                    'tanggal_mulai' => $startWib?->format('Y-m-d') ?? '',
                    'waktu_mulai' => $startWib?->format('H:i') ?? '',
                    'tanggal_akhir' => $endWib?->format('Y-m-d') ?? '',
                    'waktu_akhir' => $endWib?->format('H:i') ?? '',
                    'tanggal_mulai_label' => $startWib ? $startWib->format('d M Y') : '-',
                    'waktu_mulai_jam_label' => $startWib ? $startWib->format('H:i') . ' WIB' : '-',
                    'tanggal_akhir_label' => $endWib ? $endWib->format('d M Y') : '-',
                    'waktu_akhir_jam_label' => $endWib ? $endWib->format('H:i') . ' WIB' : '-',
                    'status' => $c->status,
                    'jumlah_pendaftar' => $c->registrations_count,
                ];
            });

        return Inertia::render('Vendor/Competitions/Index', [
            'daftarLomba' => $daftarLomba,
            'daftarKategori' => self::KATEGORI_LIST,
            'filter' => [
                'status' => $status,
                'cari' => $cari,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCompetition($request, true);

        $posterPath = null;
        if ($request->hasFile('poster')) {
            $posterPath = $request->file('poster')->store('competition-posters', 'public');
        }

        Competition::create([
            'user_id' => $request->user()->id,
            'title' => $validated['judul'],
            'category' => $validated['kategori'],
            'description' => $validated['deskripsi'],
            'registration_url' => $validated['tautan_pendaftaran'],
            'poster_path' => $posterPath,
            'min_team_size' => $validated['min_anggota'],
            'max_team_size' => $validated['max_anggota'],
            'requires_advisor' => false,
            'start_at' => $validated['start_at'],
            'deadline_at' => $validated['deadline_at'],
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Post lomba berhasil dibuat.');
    }

    public function update(Request $request, Competition $competition): RedirectResponse
    {
        $this->authorize('update', $competition);

        $statusTujuan = $request->input('status', $competition->status);
        $validated = $this->validateCompetition($request, $statusTujuan === 'published');

        $posterPath = $competition->poster_path;
        if ($request->hasFile('poster')) {
            if ($posterPath) {
                Storage::disk('public')->delete($posterPath);
            }
            $posterPath = $request->file('poster')->store('competition-posters', 'public');
        }

        $competition->update([
            'title' => $validated['judul'],
            'category' => $validated['kategori'],
            'description' => $validated['deskripsi'],
            'registration_url' => $validated['tautan_pendaftaran'],
            'poster_path' => $posterPath,
            'min_team_size' => $validated['min_anggota'],
            'max_team_size' => $validated['max_anggota'],
            'requires_advisor' => false,
            'start_at' => $validated['start_at'],
            'deadline_at' => $validated['deadline_at'],
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Post lomba berhasil diperbarui.');
    }

    public function updateStatus(Request $request, Competition $competition): RedirectResponse
    {
        $this->authorize('update', $competition);

        $data = $request->validate([
            'status' => ['required', 'in:published,archived'],
        ]);

        if ($data['status'] === 'published' && $competition->deadline_at->isPast()) {
            throw ValidationException::withMessages([
                'status' => 'Tidak dapat mempublikasikan ulang lomba yang batas waktunya sudah lewat.',
            ]);
        }

        $competition->update(['status' => $data['status']]);

        return back()->with('success', 'Status lomba berhasil diperbarui.');
    }

    private function validateCompetition(Request $request, bool $wajibMasaDepan): array
    {
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:180'],
            'kategori' => ['required', 'in:' . implode(',', self::KATEGORI_LIST)],
            'deskripsi' => ['required', 'string', 'max:5000'],
            'tautan_pendaftaran' => ['required', 'url', 'starts_with:https://', 'max:255'],
            'tanggal_mulai' => ['required', 'date_format:Y-m-d'],
            'waktu_mulai' => ['required', 'date_format:H:i'],
            'tanggal_akhir' => ['required', 'date_format:Y-m-d'],
            'waktu_akhir' => ['required', 'date_format:H:i'],
            'min_anggota' => ['required', 'integer', 'min:1', 'max:10'],
            'max_anggota' => ['required', 'integer', 'gte:min_anggota', 'max:10'],
            'poster' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'status' => ['nullable', 'in:published,archived'],
        ], [
            'tautan_pendaftaran.starts_with' => 'Tautan pendaftaran harus diawali dengan https://',
            'poster.mimes' => 'Poster harus berformat JPG, PNG, atau WebP.',
            'poster.max' => 'Ukuran poster maksimal 2 MB.',
        ]);

        $startAt = Carbon::createFromFormat('Y-m-d H:i', $data['tanggal_mulai'] . ' ' . $data['waktu_mulai'], 'Asia/Jakarta')->utc();
        $deadlineAt = Carbon::createFromFormat('Y-m-d H:i', $data['tanggal_akhir'] . ' ' . $data['waktu_akhir'], 'Asia/Jakarta')->utc();

        if ($deadlineAt->lessThanOrEqualTo($startAt)) {
            throw ValidationException::withMessages([
                'tanggal_akhir' => 'Waktu berakhir harus lebih besar dari waktu mulai.',
            ]);
        }

        if ($wajibMasaDepan && $deadlineAt->isPast()) {
            throw ValidationException::withMessages([
                'tanggal_akhir' => 'Batas waktu pendaftaran harus di masa depan.',
            ]);
        }

        return [
            ...$data,
            'status' => $data['status'] ?? 'published',
            'start_at' => $startAt,
            'deadline_at' => $deadlineAt,
        ];
    }
}
