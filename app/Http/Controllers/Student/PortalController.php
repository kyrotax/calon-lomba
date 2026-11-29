<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\CompetitionBookmark;
use App\Models\InformasiDosen;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PortalController extends Controller
{
    public function index(Request $request): Response
    {
        return $this->renderPortal($request, 'catalog');
    }

    public function detail(Request $request, int $id): Response
    {
        return $this->renderPortal($request, 'detail', $id);
    }

    public function team(Request $request): Response
    {
        return $this->renderPortal($request, 'team');
    }

    public function bookmark(Request $request): Response
    {
        return $this->renderPortal($request, 'bookmark');
    }

    public function pesan(Request $request): Response
    {
        return $this->renderPortal($request, 'pesan');
    }

    public function dosen(Request $request): Response
    {
        return $this->renderPortal($request, 'dosen');
    }

    public function profile(Request $request): Response
    {
        return $this->renderPortal($request, 'profile');
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'bio' => ['nullable', 'string', 'max:2000'],
            'skills' => ['nullable', 'array', 'max:15'],
            'skills.*' => ['string', 'max:50'],
            'portfolio_links' => ['nullable', 'array', 'max:10'],
            'portfolio_links.*' => ['string', 'url', 'starts_with:https://', 'max:500'],
        ], [
            'skills.max' => 'Maksimal 15 skill.',
            'portfolio_links.max' => 'Maksimal 10 tautan portofolio.',
            'portfolio_links.*.url' => 'Tautan portofolio harus berupa URL yang valid.',
            'portfolio_links.*.starts_with' => 'Tautan portofolio harus diawali dengan https://.',
        ]);

        $user = $request->user();
        $profile = $user->studentProfile;

        if ($profile) {
            $profile->update([
                'bio' => $validated['bio'] ?? null,
                'skills' => array_values($validated['skills'] ?? []),
                'portfolio_links' => array_values($validated['portfolio_links'] ?? []),
            ]);
        }

        return back();
    }

    public function toggleBookmark(Request $request, Competition $competition): RedirectResponse
    {
        $user = $request->user();

        $existing = CompetitionBookmark::query()
            ->where('user_id', $user->id)
            ->where('competition_id', $competition->id)
            ->first();

        if ($existing) {
            $existing->delete();
        } else {
            CompetitionBookmark::create([
                'user_id' => $user->id,
                'competition_id' => $competition->id,
            ]);
        }

        return back();
    }

    private function renderPortal(Request $request, string $initialView, ?int $initialCompId = null): Response
    {
        $user = $request->user();

        $bookmarkedIds = $user
            ? CompetitionBookmark::query()
                ->where('user_id', $user->id)
                ->pluck('competition_id')
                ->map(fn ($id) => (int) $id)
                ->all()
            : [];

        $competitions = Competition::with(['vendor.vendorProfile'])
            ->where('status', 'published')
            ->where('deadline_at', '>=', now())
            ->orderBy('deadline_at')
            ->get()
            ->map(function (Competition $comp) use ($bookmarkedIds) {
                $org = $comp->vendor?->vendorProfile?->organization_name
                    ?? $comp->vendor?->organization_name
                    ?? $comp->vendor?->name
                    ?? 'Penyelenggara';

                $words = preg_split('/\s+/', trim($org)) ?: [];
                $orgCode = collect($words)
                    ->filter()
                    ->take(2)
                    ->map(fn (string $word) => Str::upper(Str::substr($word, 0, 1)))
                    ->implode('');
                if ($orgCode === '') {
                    $orgCode = 'CL';
                }

                $posterUrl = null;
                if ($comp->poster_path) {
                    $posterUrl = Str::startsWith($comp->poster_path, ['http://', 'https://', '/'])
                        ? $comp->poster_path
                        : Storage::url($comp->poster_path);
                }

                $startWib = $comp->start_at?->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') . ' WIB';
                $deadlineWib = $comp->deadline_at?->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') . ' WIB';
                $daysLeft = max(0, (int) now()->startOfDay()->diffInDays($comp->deadline_at->copy()->startOfDay(), false));

                return [
                    'id' => $comp->id,
                    'title' => $comp->title,
                    'category' => $comp->category,
                    'org' => $org,
                    'org_code' => $orgCode,
                    'description' => $comp->description,
                    'registration_url' => $comp->registration_url,
                    'poster_url' => $posterUrl,
                    'min_team_size' => $comp->min_team_size,
                    'max_team_size' => $comp->max_team_size,
                    'requires_advisor' => (bool) $comp->requires_advisor,
                    'start_at' => $comp->start_at?->toIso8601String(),
                    'deadline_at' => $comp->deadline_at?->toIso8601String(),
                    'start_wib' => $comp->start_at ? $startWib : null,
                    'deadline_wib' => $comp->deadline_at ? $deadlineWib : null,
                    'days_left' => $daysLeft,
                    'is_bookmarked' => in_array($comp->id, $bookmarkedIds, true),
                ];
            })
            ->values();

        $lecturers = InformasiDosen::query()
            ->orderBy('nama')
            ->get()
            ->map(function (InformasiDosen $dosen) {
                $fotoUrl = null;
                if ($dosen->foto_path) {
                    $fotoUrl = Str::startsWith($dosen->foto_path, ['http://', 'https://', '/'])
                        ? $dosen->foto_path
                        : Storage::url($dosen->foto_path);
                }

                return [
                    'id' => $dosen->id,
                    'nip' => $dosen->nip,
                    'nama' => $dosen->nama,
                    'jabatan_akademik' => $dosen->jabatan_akademik,
                    'program_studi' => $dosen->program_studi,
                    'fakultas' => $dosen->fakultas,
                    'lokasi_ruangan' => $dosen->lokasi_ruangan,
                    'pendidikan_terakhir' => $dosen->pendidikan_terakhir,
                    'foto_path' => $fotoUrl,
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
                ];
            })
            ->values();

        return Inertia::render('Student/Portal', [
            'initialView' => $initialView,
            'initialCompId' => $initialCompId,
            'competitions' => $competitions,
            'lecturers' => $lecturers,
            'bookmarkedIds' => $bookmarkedIds,
        ]);
    }
}
