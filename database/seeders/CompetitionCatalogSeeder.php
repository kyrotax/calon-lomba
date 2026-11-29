<?php

namespace Database\Seeders;

use App\Http\Controllers\Vendor\VendorCompetitionController;
use App\Models\Competition;
use App\Models\User;
use App\Models\VendorProfile;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class CompetitionCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $vendor = User::firstOrCreate(
            ['email' => 'vendor@calo.test'],
            [
                'name' => 'Vendor CaLo',
                'password' => Hash::make('password'),
                'role' => 'vendor',
                'is_active' => true,
                'email_verified_at' => now(),
                'otp_verified_at' => now(),
                'organization_name' => 'CaLo Official Partner',
            ]
        );

        VendorProfile::updateOrCreate(
            ['user_id' => $vendor->id],
            [
                'organization_name' => $vendor->organization_name ?: 'CaLo Official Partner',
                'organization_type' => 'Komunitas & Penyelenggara Lomba',
                'description' => 'Akun penyelenggara resmi katalog lomba CaLo.',
                'website_url' => 'https://calo.test',
                'contact_email' => 'vendor@calo.test',
                'contact_phone' => '081234567890',
                'is_profile_complete' => true,
            ]
        );

        $posterSources = [
            'posters/poster-1.png' => public_path('images/posters/poster-1.png'),
            'posters/poster-2.jpeg' => public_path('images/posters/poster-2.jpeg'),
            'posters/poster-3.jpeg' => public_path('images/posters/poster-3.jpeg'),
            'posters/step-01-cari.webp' => public_path('images/illustrations/step-01-cari.webp'),
        ];

        foreach ($posterSources as $targetPath => $sourcePath) {
            if (File::exists($sourcePath) && ! Storage::disk('public')->exists($targetPath)) {
                Storage::disk('public')->put($targetPath, File::get($sourcePath));
            }
        }

        $items = [
            [
                'title' => 'Treasury Festival 2026 — Policy & Creative',
                'category' => 'Bisnis & Kewirausahaan',
                'description' => 'Kompetisi kebijakan publik dan kreativitas mahasiswa tingkat nasional yang diselenggarakan oleh PKN STAN.',
                'registration_url' => 'https://pknstan.ac.id/treasury-festival-2026',
                'poster_path' => 'posters/poster-1.png',
                'min_team_size' => 1,
                'max_team_size' => 3,
                'start_at' => Carbon::parse('2026-11-20 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2026-12-14 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'Rector Cup USK XVI — Chess Tournament',
                'category' => 'Lainnya',
                'description' => 'Turnamen catur mahasiswa tingkat nasional dalam rangkaian Rector Cup USK XVI oleh UKM Catur USK.',
                'registration_url' => 'https://usk.ac.id/rector-cup-xvi',
                'poster_path' => 'posters/poster-2.jpeg',
                'min_team_size' => 1,
                'max_team_size' => 2,
                'start_at' => Carbon::parse('2026-11-20 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2026-12-20 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'Blueprint: International Debate Competition',
                'category' => 'Karya Tulis & Riset',
                'description' => 'Kompetisi debat internasional oleh AIESEC in PM untuk mengasah argumentasi kritis dan kepemimpinan global.',
                'registration_url' => 'https://aiesec.or.id/blueprint-debate',
                'poster_path' => 'posters/poster-3.jpeg',
                'min_team_size' => 3,
                'max_team_size' => 3,
                'start_at' => Carbon::parse('2026-11-20 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2026-12-28 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'GEMASTIK 2026 — Cabang Pengembangan Perangkat Lunak',
                'category' => 'Teknologi & IT',
                'description' => 'Kompetisi nasional bergengsi untuk menguji kemampuan pengembangan perangkat lunak berbasis inovasi kampus. Terbuka untuk seluruh mahasiswa aktif D3/S1 di Indonesia.',
                'registration_url' => 'https://gemastik.kemdikbud.go.id',
                'poster_path' => 'posters/poster-1.png',
                'min_team_size' => 2,
                'max_team_size' => 5,
                'start_at' => Carbon::parse('2026-11-20 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2026-12-16 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'UI/UX Design Challenge — COMPFEST 18',
                'category' => 'UI/UX & Desain',
                'description' => 'Kompetisi desain pengalaman pengguna tingkat nasional untuk menciptakan solusi digital inklusif dan berdampak nyata.',
                'registration_url' => 'https://compfest.id',
                'poster_path' => 'posters/poster-2.jpeg',
                'min_team_size' => 2,
                'max_team_size' => 3,
                'start_at' => Carbon::parse('2026-11-20 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2026-12-21 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'National Business Case Competition (NBCC)',
                'category' => 'Bisnis & Kewirausahaan',
                'description' => 'Adu strategi bisnis komprehensif untuk menyelesaikan studi kasus riil korporasi besar di Indonesia bersama tim lintas disiplin.',
                'registration_url' => 'https://nbcc-ugm.id',
                'poster_path' => 'posters/poster-3.jpeg',
                'min_team_size' => 3,
                'max_team_size' => 3,
                'start_at' => Carbon::parse('2026-11-25 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2027-01-16 23:59:00', 'Asia/Jakarta')->utc(),
            ],
            [
                'title' => 'Hackathon AI & Cybersecurity 2027',
                'category' => 'Teknologi & IT',
                'description' => 'Hackathon kilat 24 jam membangun aplikasi berbasis AI dan sains data yang aman dari ancaman siber modern.',
                'registration_url' => 'https://gdgoc.dev',
                'poster_path' => 'posters/step-01-cari.webp',
                'min_team_size' => 3,
                'max_team_size' => 4,
                'start_at' => Carbon::parse('2026-11-25 00:00:00', 'Asia/Jakarta')->utc(),
                'deadline_at' => Carbon::parse('2027-02-11 23:59:00', 'Asia/Jakarta')->utc(),
            ],
        ];

        foreach ($items as $item) {
            if (! in_array($item['category'], VendorCompetitionController::KATEGORI_LIST, true)) {
                throw new \InvalidArgumentException("Invalid category: {$item['category']}");
            }

            Competition::updateOrCreate(
                [
                    'user_id' => $vendor->id,
                    'title' => $item['title'],
                ],
                [
                    'category' => $item['category'],
                    'description' => $item['description'],
                    'registration_url' => $item['registration_url'],
                    'poster_path' => $item['poster_path'],
                    'min_team_size' => $item['min_team_size'],
                    'max_team_size' => $item['max_team_size'],
                    'requires_advisor' => false,
                    'start_at' => $item['start_at'],
                    'deadline_at' => $item['deadline_at'],
                    'status' => 'published',
                ]
            );
        }
    }
}
