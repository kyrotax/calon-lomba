# Product Requirements & Design Document (PRD) — CaLo (Current Scope Baseline)

| Field | Nilai |
|---|---|
| **Proyek** | `calon-lomba` — **CaLo** (Platform Wadah Lomba & Kolaborasi Tim Mahasiswa) |
| **Versi** | **V3.0 (Current Scope Baseline — 3 Roles)** |
| **Tanggal** | 2026-11-29 |
| **Basis revisi** | Pembaruan menyeluruh dari `PRD V2.0` (2026-11-26) agar **100% sinkron dengan implementasi dan ruang lingkup aktif repositori `calon-lomba`** saat ini |
| **Stack Aktual** | PHP 8.3+ · Laravel 13 (`^13.17`) · Inertia.js (`inertia-laravel ^3.8` / `@inertiajs/react ^3.11`) · React 19 (`^19.3`) · Tailwind CSS v4 · Vite 8 · Motion (`^14.14`) · Lucide React (`^1.83`) · SQLite (dev/test) / MySQL 8+ atau PostgreSQL 15+ (staging/prod) · PHPUnit 12 |
| **Aktor Aktif** | **3 Role:** Mahasiswa (`student`), Vendor/Penyelenggara (`vendor`), Admin Kemahasiswaan (`admin`). *(Role Dosen Pembimbing / `advisor` & Surat Tugas PDF ditunda ke Fase 2)* |
| **Status Implementasi** | Landing Page, Auth, Admin Panel & Vendor Flow **Live (Full-Stack, 35 PHPUnit tests hijau)** · Portal Mahasiswa & Self-Register Mahasiswa **Frontend Prototype (Menunggu Integrasi Backend)** |

---

## 0. Riwayat Revisi, Skema ID & Ringkasan Pembaruan

| Versi | Tanggal | Ringkasan Perubahan | Status |
|---|---|---|---|
| V0 | 2026-11-25 | Draf desain awal: konteks, role, alur inti, data model dasar, dan diagram awal. | Digantikan V1 |
| V1.0 | 2026-11-26 | Ekspansi penuh (28 UC, 18 tabel, 7 cron job, SIMKATMAWA, SSRF, audit log). | Dinilai *over-engineered* |
| V2.0 | 2026-11-26 | Kurasi Lean MVP (13 UC, 12 tabel, 4 role termasuk Dosen Pembimbing & Surat Tugas PDF DomPDF). | Digantikan V3.0 |
| **V3.0** | **2026-11-29** | **Penyelarasan Scope & Codebase Aktual:** penonaktifan role **Dosen Pembimbing (`advisor`)**, kuota/jadwal konsultasi, proposal PDF, serta **Surat Tugas PDF (`DomPDF`)** ke **Fase 2**; penyelarasan 1:1 skema database & validasi aktual (`users`, `student_profiles`, `vendor_profiles`, `otp_verifications`, `competitions`, `teams`, `competition_registrations` + target integrasi Mahasiswa); penambahan **Self-Register Mahasiswa**; serta dokumentasi fitur **Landing Page (termasuk 360° Tim Kami)** & **Portal Mahasiswa**. | **Active Baseline** |

### 0.1 Skema ID

`FR-<MODUL>-nn` kebutuhan fungsional · `BR-<AREA>-nn` aturan bisnis · `NFR-<KAT>-nn` non-fungsional · `UC-nn` use case · `AC-UCnn-nn` acceptance criteria · `KPI-nn` metrik · `RSK-nn` risiko · `DEC-nn` keputusan · `Q-nn` pertanyaan terbuka · `AD-nn` / `SD-nn` / `ST-nn` diagram aktivitas / urutan / status.

Modul aktif V3.0: `LND` landing page · `AUTH` autentikasi & registrasi akun · `USR` kelola pengguna (Admin) · `VND` vendor & OTP · `CMP` lomba & moderasi · `PRF` profil & portofolio mahasiswa · `TEAM` kolaborasi tim · `REG` registrasi lomba.

### 0.2 Ringkasan Perubahan V2.0 → V3.0 (Penyelarasan Aktual)

1. **Hanya 3 Role Aktif (`student`, `vendor`, `admin`):** Role **Dosen Pembimbing (`advisor` / `dosen`) tidak digunakan di ruang lingkup saat ini**. Backend (`StoreUserRequest`, `UserController`, `VendorCompetitionController`) secara eksplisit menolak pembuatan akun role `dosen` dan mengunci `requires_advisor = false`.
2. **Fitur Dosen, Booking & Surat Tugas PDF dipindahkan ke Fase 2:** Modul kuota bimbingan, jadwal konsultasi dosen, unggah draft proposal PDF, `barryvdh/laravel-dompdf`, `config/calo.php`, `assignment_letters`, `advisor_profiles`, `advisor_schedules`, dan `advisor_bookings` dikeluarkan dari scope aktif V3.0.
3. **Alur Registrasi Lomba langsung (`registered | cancelled`):** Leader mendaftarkan tim ke lomba yang aktif → sistem merekam `member_snapshot` dengan status `registered` dan langsung mengarahkan ke tautan pendaftaran eksternal Vendor (`registration_url`, wajib `https://`).
4. **Penambahan Self-Register Mahasiswa:** Selain dibuat oleh Admin (`/admin/users`), Mahasiswa dapat melakukan **daftar mandiri (self-register)** melalui form Portal Auth (`registerStudent` di `AuthPortal.jsx` — target integrasi backend pada sprint berikutnya).
5. **Skema & Validasi 100% Sesuai Migrasi Aktual:**
   - Status OTP Vendor memakai `users.otp_verified_at` (bukan `email_verified_at`).
   - Profil Mahasiswa memakai kolom aktual `nim`, `prodi`, `fakultas`, `angkatan` (`student_profiles`).
   - Kategori lomba dan tipe organisasi Vendor tidak lagi `[NEEDS CONFIRMATION]`, melainkan sudah final sesuai konstanta controller (`5 kategori lomba`, `5 tipe organisasi vendor`).
   - Lomba menggunakan **4 input jadwal WIB** (`tanggal_mulai`, `waktu_mulai`, `tanggal_akhir`, `waktu_akhir`) → disimpan UTC (`start_at`, `deadline_at`).
6. **Transparansi Status Implementasi:** Memisahkan dengan tegas modul yang **sudah Live Full-Stack**, modul yang baru selesai pada tahap **Frontend Prototype (UI + Mock Data)**, serta fitur yang ditunda ke **Fase 2**.

### 0.3 Status Implementasi Modul Saat Ini

| Modul | Status Saat Ini | Lokasi Utama di Repo |
|---|---|---|
| **Landing Page + 360° Tim Kami** | **Live (Implemented)** | `Landing.jsx`, `Navbar.jsx`, `HeroSection.jsx`, `Team360Section.jsx`, `FlowSection.jsx`, `CompetitionCatalogSection.jsx`, `PartnerSection.jsx`, `Footer.jsx` |
| **Autentikasi (Login/Logout)** | **Live (Full-Stack + Tested)** | `AuthController.php`, `Pages/Auth/Login.jsx`, `AuthPortal.jsx` |
| **Self-Register Mahasiswa** | **Frontend Prototype (Target Backend)** | View `registerStudent` di `AuthPortal.jsx` (perlu `StudentRegisterController` & route `POST /register`) |
| **Vendor (Register, OTP Email, Profil, Post Lomba)** | **Live (Full-Stack + Tested)** | `Vendor/*Controller.php`, `EnsureVendorOtpVerified`, `EnsureVendorProfileComplete`, `Pages/Vendor/*` |
| **Admin (Dashboard, Users, Moderasi Lomba, Monitor Registrasi)** | **Live (Full-Stack + Tested)** | `Admin/*Controller.php`, `EnsureUserHasRole`, `Pages/Admin/*` |
| **Portal Mahasiswa (Katalog, Bookmark, Tim/Kode, Profil, Registrasi)** | **Frontend Prototype (Target Backend)** | `Pages/Student/Portal.jsx`, `Layouts/StudentLayout.jsx`, `hooks/useStudentPortal.js`, `data/student/*`, preview routes `/student/*` |
| **Direktori Dosen, Group Chat Tim & Mailbox Lanjutan** | **Mock UI / Ditunda ke Fase 2** | `ChatView.jsx`, `LecturersView.jsx`, `MailboxModal.jsx` (mock frontend saja; tidak masuk integrasi backend V3.0) |

---

## 1. Latar Belakang & Tujuan

Mahasiswa kerap kesulitan menemukan partner tim lintas jurusan dengan *skill* yang relevan serta melacak informasi lomba resmi yang sering tenggelam di grup percakapan. Di sisi lain, penyelenggara lomba (*vendor*) membutuhkan wadah publikasi terpusat dengan identitas penyelenggara yang terverifikasi dan moderasi yang tertata.

**CaLo (`calon-lomba`)** hadir sebagai wadah terpusat yang menghubungkan:
1. **Landing Page showcase interaktif** (Hero, Tim Kami 360°, Alur CaLo, Katalog Lomba Pilihan, Mitra Lomba) untuk menarik mahasiswa dan mitra penyelenggara.
2. **Portal Vendor terverifikasi OTP Email** untuk memublikasikan dan mengelola informasi lomba secara mandiri.
3. **Panel Admin Kemahasiswaan** untuk mengelola akun pengguna (`student`, `vendor`, `admin`), memoderasi post lomba, dan memantau pendaftaran tim.
4. **Portal Mahasiswa** untuk menjelajahi katalog lomba, menyimpan bookmark, mengelola portofolio berbasis *skill*, membentuk tim lintas jurusan (kode tim / tim terbuka), hingga mencatat registrasi lomba dan lanjut mendaftar ke tautan resmi Vendor.

---

## 2. Goals, Metrik Keberhasilan, Non-Goals & Anti-Goals

### 2.1 Goals

| ID | Goal |
|---|---|
| **G1** | Mempermudah mahasiswa menemukan lomba resmi terverifikasi, menyimpan bookmark, melengkapi profil *skill*, dan membentuk tim lintas jurusan melalui *Create/Join Team*. |
| **G2** | Menyediakan wadah katalog lomba terkurasi dari Vendor yang terverifikasi OTP Email, memiliki profil organisasi + kontak PIC lengkap, dan dapat dimoderasi Admin. |
| **G3** | Menyediakan pengelolaan akun terpusat, pemantauan pendaftaran tim beserta `member_snapshot`, serta pengalaman responsif desktop & mobile di seluruh alur. |

### 2.2 Metrik Keberhasilan (Usulan)

| ID | Goal | Metrik | Sumber Data | Target Usulan |
|---|---|---|---|---|
| **KPI-01** | G1 | Median waktu dari akun Mahasiswa aktif hingga bergabung atau membuat tim | `users.created_at` → `teams.created_at` | ≤ 3 hari |
| **KPI-02** | G1 | Median waktu dari tim dibuat hingga pencatatan registrasi lomba pertama | `teams.created_at` → `competition_registrations.created_at` | ≤ 7 hari |
| **KPI-03** | G2 | Rasio Vendor terverifikasi OTP & profil lengkap yang memiliki minimal 1 lomba `published` | `vendor_profiles` + `competitions` | ≥ 80% |

### 2.3 Non-Goals (Di Luar Scope Saat Ini / Fase 2)

Hal-hal berikut **tidak** termasuk fungsionalitas sistem pada V3.0 (baik ditunda ke Fase 2 maupun di luar visi MVP):

* **Role Dosen Pembimbing (`advisor` / `dosen`):** pembuatan akun dosen, manajemen kuota & jadwal bimbingan (`advisor_profiles`, `advisor_schedules`), Direktori Dosen, dan proses review/approval proposal.
* **Penerbitan Surat Tugas PDF Otomatis:** unggah draft proposal PDF, `advisor_bookings`, `assignment_letters`, `barryvdh/laravel-dompdf`, nomor surat otomatis, dan `config/calo.php`. *(Dipindahkan ke Roadmap Fase 2)*.
* **Komunikasi Real-Time & Inbox Internal:** Group Chat tim real-time (`ChatView` dengan backend WebSocket/polling) dan Mailbox rekrutmen otomatis *(sementara hanya tampil sebagai mock prototipe di frontend)*.
* **Integrasi SIMKATMAWA Kemdiktisaintek** dan ekspor pelaporan 18 kolom.
* **Sistem Pembayaran & Pendaftaran Resmi di Dalam CaLo:** transaksi biaya lomba dan formulir resmi tetap dilakukan di situs eksternal milik Vendor melalui `registration_url`.
* **Cron Job / Scheduler Otomatis:** penyaringan lomba melewati deadline dilakukan langsung melalui query database (`deadline_at >= NOW()`).
* **SMS Gateway Berbayar:** pengiriman OTP Vendor menggunakan Email SMTP melalui `OtpSenderInterface`.

### 2.4 Anti-Goals

* **Katalog Penuh Spam:** Vendor wajib verifikasi OTP Email 6 digit + melengkapi profil organisasi dan kontak PIC sebelum bisa membuat post lomba, dan Admin memegang kendali penuh moderasi (`archived` / `removed`).
* **Over-Engineering Infrastruktur:** Hindari cron job, *live ping* anti-SSRF pada `registration_url`, maupun ketergantungan library PDF sebelum alur mahasiswa inti terhubung penuh ke database.

---

## 3. Pendekatan Arsitektur

| Aspek | Laravel 13 + Inertia.js (React 19) Monolith *(Dipilih & Berjalan)* | Laravel REST API + React SPA Terpisah |
|---|---|---|
| **Mekanisme** | Satu repositori monolith menggunakan `@inertiajs/react`, Role & Vendor Middleware, Laravel Policy, session auth, serta aset publik di `storage/app/public`. | REST API (Sanctum) + frontend SPA terpisah. |
| **Kelebihan** | Integrasi state & validasi cepat tanpa overhead CORS/token; Feature Test PHPUnit terpadu mencakup controller, middleware, & rendering komponen Inertia. | Siap untuk aplikasi mobile native. |
| **Kekurangan** | Frontend terikat pada backend Laravel. | Biaya setup dan sinkronisasi API lebih tinggi. |

---

## 4. Batasan & Asumsi Teknis

* **Runtime Backend:** PHP `^8.3`, Laravel `^13.17`, Inertia Laravel `^3.8`.
* **Runtime Frontend:** React `^19.3.1`, `@inertiajs/react ^3.11.0`, Tailwind CSS v4, Vite 8, `motion ^14.14.0`, `lucide-react ^1.83.0`.
* **Database:** SQLite untuk *local dev* & PHPUnit Feature Test; MySQL 8+ atau PostgreSQL 15+ untuk staging & produksi.
* **Zona Waktu:** seluruh timestamp (`start_at`, `deadline_at`, `expires_at`, dll.) disimpan dalam **UTC** di database, lalu dikonversi & ditampilkan dalam **`Asia/Jakarta` (WIB)** pada UI dan input form.
* **OTP Vendor:** dikirim melalui Laravel Mail / SMTP (`App\Services\MailOtpSender` mengimplementasikan `App\Contracts\OtpSenderInterface` dengan template `App\Mail\VendorOtpMail`).
* **Optimasi Aset Media:** aset statis Landing Page 360° dikompresi sebagai sprite sheet & pose WebP (`public/images/team360/*`) serta video WebM transparan khusus viewport desktop (`>= 768px`), sedangkan mobile (`< 768px`) memakai `*_depan.webp` ringan tanpa memuat video `.webm`.
* **Route Preview Mahasiswa:** saat ini route `/student/*` pada `routes/web.php` masih bersifat *public preview routes* tanpa middleware `auth` / `role:student` karena memakai data mock. Saat integrasi backend Mahasiswa dimulai, route ini wajib dipindahkan ke grup `middleware(['auth', 'role:student'])`.

---

## 5. Aktor & Hak Akses

### 5.1 Peran Aktif (3 Aktor)

1. **Mahasiswa (`student`)**
   - Akun dapat dibuat mandiri lewat **Self-Register Mahasiswa** *(target backend sprint berikutnya)* maupun dibuat/dikelola oleh Admin (`/admin/users`).
   - Mengelola portofolio pribadi (`bio`, `skills`, `portfolio_links`, riwayat lomba), menjelajahi katalog & menyimpan bookmark, serta membuat tim (`leader`) atau bergabung ke tim (`member`) dan mencatat pendaftaran tim ke lomba.
   - **Data akademik hanya-baca (`DEC-07`):** setelah terdaftar, `nim`, `prodi`, `fakultas`, dan `angkatan` hanya dapat diubah oleh Admin (Mahasiswa tidak dapat memodifikasi field akademik lewat form edit portofolio).
2. **Vendor / Penyelenggara (`vendor`)**
   - Melakukan *self-register* (`/vendor/register`), memverifikasi OTP 6 digit via Email (`/vendor/verify-otp`), melengkapi profil organisasi + logo (`/vendor/profile`), serta mengelola post lomba (`/vendor/competitions`).
3. **Admin Kemahasiswaan (`admin`)**
   - Mengelola akun pengguna (`mahasiswa`, `vendor`, `admin` — **tanpa role `dosen`**), mereset kata sandi & toggle aktif/nonaktif akun, memoderasi seluruh post lomba (`published`, `archived`, soft delete `removed`, restore), dan memantau pendaftaran lomba beserta snapshot anggota tim.

> [!NOTE]
> **Catatan Artefak UI Prototipe:** Pada kode prototipe saat ini masih terdapat kartu pilihan role `advisor` di `AuthPortal.jsx` serta tampilan mock `/student/dosen` (`LecturersView.jsx`). Sesuai V3.0, backend menolak role `dosen`/`advisor`, `requires_advisor` dikunci `false`, dan kedua elemen UI tersebut ditandai sebagai *placeholder non-aktif* sampai Fase 2.

### 5.2 Matriks Otorisasi per Aksi & Objek

Legenda: ✔ boleh · ✖ ditolak (`HTTP 403`) · **own** hanya milik sendiri · **L** Leader tim terkait · **TP** Target integrasi backend Mahasiswa.

| Aksi / Objek | Student | Vendor | Admin | Status Backend |
|---|---|---|---|---|
| Mengakses Landing Page publik (`/`) | ✔ | ✔ | ✔ | Live |
| Login & Logout (`/login`, `/logout`) | ✔ | ✔ | ✔ | Live |
| Self-register Mahasiswa | ✔ *(guest)* | ✖ | ✖ | **TP** |
| Self-register Vendor & Verifikasi OTP Email | ✖ | ✔ *(own)* | ✖ | Live |
| Lengkapi / ubah Profil Organisasi Vendor | ✖ | **own** *(setelah OTP)* | ✖ | Live |
| Kelola akun pengguna (`student\|vendor\|admin`), reset password, aktif/nonaktif | ✖ | ✖ | ✔ | Live |
| Buat / edit / arsipkan / buka ulang post lomba | ✖ | **own** *(profil lengkap)* | ✔ *(edit, status, hapus, pulihkan)* | Live |
| Lihat katalog lomba aktif (`published` & belum deadline) | ✔ | **own** *(+ arsip)* | ✔ *(semua status)* | Portal: **TP** · Vendor/Admin: Live |
| Simpan / hapus Bookmark lomba | **own** | ✖ | ✖ | **TP** |
| Kelola portofolio mahasiswa (`bio`, `skills`, `portfolio_links`) | **own** | ✖ | ✔ | **TP** |
| Create Team, Join Team (`open` / `team_code`), Leave Team | ✔ | ✖ | ✖ | **TP** |
| Buka/tutup tim (`open`/`closed`), Kick Member | **L** | ✖ | ✖ | **TP** |
| Daftar Lomba (`Join Competition`) & Batalkan registrasi tim | **L** | ✖ | ✖ | **TP** |
| Pantau seluruh daftar registrasi tim & `member_snapshot` | ✖ | ✖ | ✔ *(read-only)* | Live |

---

## 6. Glosarium, Status & Parameter Sistem

### 6.1 Glosarium

| Istilah | Arti Baku di Sistem |
|---|---|
| **Post Lomba (`competitions`)** | Publikasi kompetisi yang dibuat oleh Vendor terverifikasi dan dapat dimoderasi Admin. |
| **Tim (`teams`)** | Kelompok persisten mahasiswa dengan kode unik (`team_code`, mis. `CALO-8F2K1A`) yang dapat mendaftar ke berbagai lomba. |
| **Registrasi (`competition_registrations`)** | Pencatatan keikutsertaan satu tim pada satu lomba di CaLo sebagai pengantar menuju tautan pendaftaran eksternal Vendor. |
| **Snapshot Anggota (`member_snapshot`)** | Salinan JSON (`nama`/`name`, `nim`, `prodi`, `peran`/`role`) daftar anggota tim pada saat Leader mencatat pendaftaran lomba, agar audit riwayat tetap utuh meski komposisi tim berubah. |

### 6.2 Tabel Status & Transisi Aktual

| Entitas | Status Valid | Transisi yang Diizinkan (Aktor) |
|---|---|---|
| **Post Lomba (`competitions.status`)** | `published` | → `archived` (Vendor / Admin) · → `removed` (Admin, *soft delete* dengan `removed_reason`) |
| | `archived` | → `published` (Vendor bila `deadline_at` di masa depan / Admin) · → `removed` (Admin) |
| | `removed` | → `archived` (Admin via `/restore`, membersihkan `removed_reason` & `removed_at`) |
| **Registrasi (`competition_registrations.status`)** | `registered` | → `cancelled` (Leader tim terkait) |
| | `cancelled` | Terminal. Tim dapat membuat registrasi baru jika lomba masih `published` & belum deadline. |
| **Tim (`teams.member_status`)** *(TP)* | `open` ↔ `closed` | Leader tim terkait. |

### 6.3 Parameter & Batas Sistem Aktual

| Parameter | Nilai Aktual | Sumber di Codebase |
|---|---|---|
| Role akun yang didukung | `student` (`mahasiswa`), `vendor`, `admin` | `StoreUserRequest.php`, `UserController.php` |
| Kategori lomba baku (5) | `Teknologi & IT`, `UI/UX & Desain`, `Bisnis & Kewirausahaan`, `Karya Tulis & Riset`, `Lainnya` | `VendorCompetitionController::KATEGORI_LIST` |
| Tipe organisasi Vendor (5) | `komunitas`, `himpunan`, `perusahaan`, `instansi`, `lainnya` | `VendorProfileController.php` |
| Rate limit login | Maksimal **5** percobaan gagal / **15 menit** per `email + IP` (`HTTP 429`) | `AuthController.php` |
| OTP Email Vendor | **6 digit** acak (disimpan `Hash::make`), masa berlaku **10 menit**, jeda resend **60 detik** (`HTTP 429`) | `VendorRegisterController.php`, `VendorOtpController.php` |
| Batas anggota tim | `min_team_size >= 1`, `max_team_size >= min`, `max_team_size <= 10` | `VendorCompetitionController.php` |
| Batas unggahan berkas | Poster lomba: `JPG/JPEG/PNG/WebP` **≤ 2 MB** · Logo vendor: `JPG/JPEG/PNG/WebP` **≤ 1 MB** *(SVG ditolak)* | `VendorCompetitionController.php`, `VendorProfileController.php` |
| Paginasi daftar | Vendor Lomba: **12**/halaman · Admin Users / Competitions / Registrations: `5, 10, 20, 25, 50` (default **20**) | Controller Index masing-masing |

---

## 7. Aturan Bisnis (Business Rules)

### 7.1 Autentikasi & Kelola Akun

| ID | Aturan |
|---|---|
| **BR-AUTH-01** | **Tiga role aktif:** `student`, `vendor`, dan `admin`. Role `dosen` / `advisor` dinonaktifkan dan ditolak pada pembuatan akun. Admin dapat membuat akun `mahasiswa`, `vendor`, dan `admin`; Vendor mendaftar mandiri via `/vendor/register`; Mahasiswa dapat mendaftar mandiri via alur registrasi Mahasiswa *(target backend sprint berikutnya)*. |
| **BR-AUTH-02** | `email` wajib unik untuk seluruh pengguna. `phone` dinormalisasi ke format E.164 Indonesia (`08...` → `+62...`, diikuti `9–13` digit pada `StoreUserRequest`, atau `8–13` digit pada form Vendor), bersifat unik jika diisi, dan **wajib** saat Vendor self-register. |
| **BR-AUTH-03** | Akun dengan `is_active = false` ditolak saat login dengan pesan **"Akun tidak aktif, hubungi Admin"**. |
| **BR-AUTH-04** | Login dibatasi 5 kegagalan per (`email` + `IP`) dengan lockout 15 menit (`HTTP 429`). Kredensial salah menghasilkan pesan seragam (`"Email atau kata sandi salah."`). |
| **BR-AUTH-05** | Admin tidak dapat menonaktifkan dirinya sendiri dan tidak dapat menonaktifkan Admin aktif terakhir (`UserController.php`). |

### 7.2 Vendor & OTP Email

| ID | Aturan |
|---|---|
| **BR-OTP-01** | Saat Vendor mendaftar (`/vendor/register`), sistem membuat record `users` (`role = vendor`, `otp_verified_at = null`), `vendor_profiles` awal (`is_profile_complete = false`), dan `otp_verifications` berisi hash OTP 6 digit berlaku 10 menit, lalu mengirimkannya ke email Vendor melalui `OtpSenderInterface`. |
| **BR-OTP-02** | Kirim ulang OTP (`/vendor/resend-otp`) dikenai jeda **60 detik** (`HTTP 429` jika terlalu cepat); OTP baru otomatis membatalkan OTP lama dengan mengambil OTP belum terverifikasi terbaru. |
| **BR-OTP-03** | Vendor dengan `otp_verified_at = null` dibatasi oleh middleware `EnsureVendorOtpVerified` hanya untuk mengakses `/vendor/verify-otp` dan `/logout`. Setelah lolos verifikasi, `otp_verifications.verified_at` dan `users.otp_verified_at` diisi, lalu diarahkan ke `/vendor/profile`. |
| **BR-VND-01** | Vendor hanya dapat mengakses manajemen lomba (`/vendor/competitions*`) jika `otp_verified_at` terisi, `is_active = true`, dan `vendor_profiles.is_profile_complete = true` (`EnsureVendorProfileComplete`). |
| **BR-VND-02** | Penamaan penyelenggara di katalog & dashboard mengutamakan `vendor_profiles.organization_name` / `users.organization_name`, dengan fallback ke `users.name`. |

### 7.3 Post Lomba & Katalog

| ID | Aturan |
|---|---|
| **BR-CMP-01** | Setiap post lomba wajib menggunakan salah satu dari 5 kategori baku (`VendorCompetitionController::KATEGORI_LIST`) dan memiliki `registration_url` berawalan **`https://`** (`≤ 255` karakter). |
| **BR-CMP-02** | Jadwal lomba dimasukkan dalam 4 field WIB (`tanggal_mulai`, `waktu_mulai`, `tanggal_akhir`, `waktu_akhir`), dikonversi ke UTC (`start_at`, `deadline_at`) dengan syarat `deadline_at > start_at`, serta `deadline_at` di masa depan saat publikasi. |
| **BR-CMP-03** | Kolom `competitions.requires_advisor` dikunci bernilai **`false`** pada backend saat Vendor membuat/mengedit lomba hingga Fase 2 diaktifkan. |
| **BR-CMP-04** | Katalog Mahasiswa publik hanya menampilkan lomba berstatus `published` dengan `deadline_at >= NOW()`, diurutkan dari deadline terdekat. |
| **BR-CMP-05** | Admin dapat memoderasi post lomba melalui edit data, ubah status (`published ↔ archived`), *soft delete* (`status = removed`, `removed_reason` wajib 10–1.000 karakter, `removed_at`), serta memulihkan post `removed` kembali ke `archived` (`restore`). Post `removed` otomatis disembunyikan dari daftar lomba Vendor. |

### 7.4 Tim & Registrasi Lomba *(Target Integrasi Backend Mahasiswa)*

| ID | Aturan |
|---|---|
| **BR-TEAM-01** | Pembuat tim otomatis menjadi `leader` (`teams.leader_id` dan `team_members.role = leader`) dengan `team_code` unik dan `member_status = open`. |
| **BR-TEAM-02** | **Join Team bersifat langsung** pada tim `open` selama jumlah anggota `< 10` dan mahasiswa belum tergabung di tim tersebut (baik lewat daftar tim terbuka maupun kode tim). |
| **BR-TEAM-03** | Leader tidak dapat keluar (`Leave`) selama masih ada member lain. Hanya Leader yang dapat mengubah status `open`/`closed` dan mengeluarkan (`Kick`) member. |
| **BR-TEAM-04** | Perubahan anggota setelah registrasi dibuat tidak mengubah `member_snapshot` pada `competition_registrations` yang sudah tercatat. |
| **BR-REG-01** | Hanya **Leader** yang dapat mendaftarkan tim ke lomba (`Join Competition`) setelah lolos cek: lomba `published` & belum deadline, `min_team_size ≤ jumlah anggota ≤ max_team_size`, serta tim belum memiliki registrasi berstatus `registered` pada lomba yang sama. |
| **BR-REG-02** | Saat validasi registrasi lolos, sistem langsung menyimpan `competition_registrations` berstatus **`registered`** beserta `member_snapshot` JSON dan menampilkan tombol menuju **`registration_url` Vendor** (tidak ada alur booking dosen maupun surat tugas). |
| **BR-REG-03** | Leader dapat membatalkan pencatatan registrasi (`registered → cancelled`); setelah dibatalkan, tim dapat mendaftar ulang selama lomba masih aktif. |

---

## 8. Kebutuhan Fungsional (FR)

Prioritas: **M** MUST · **S** SHOULD.

### 8.1 Alur Kritis (Wajib Teruji PHPUnit Feature Test)

| ID | Alur Kritis | Use Case | Status Saat Ini |
|---|---|---|---|
| **CF-01** | Login, rate limiting 5x/15 mnt, akun nonaktif, redirect per role, dan Role Middleware | `UC-01` | **Live (Tested)** |
| **CF-02** | Kelola akun Admin (`mahasiswa`, `vendor`, `admin` + tolak `dosen`), keunikan NIM/email/HP, & guard Admin | `UC-02` | **Live (Tested)** |
| **CF-03** | Registrasi Vendor → OTP Email (hash, TTL 10 mnt, cooldown 60 dtk) → Profil Organisasi → Buat/Edit/Arsip Post Lomba | `UC-05`, `UC-06`, `UC-07` | **Live (Tested)** |
| **CF-04** | Moderasi Post Lomba Admin (`edit`, `archived`, `removed` + alasan, `restore`) & Monitor Registrasi Tim | `UC-03`, `UC-04` | **Live (Tested)** |
| **CF-05** | Self-Register Mahasiswa, Portofolio, Bookmark, Create/Join/Manage Tim & Daftar Lomba (`registered`) | `UC-01`, `UC-08`, `UC-09`, `UC-10` | **Frontend Prototype (Target Backend)** |

### 8.2 Tabel Kebutuhan Fungsional per Modul

| ID | Kebutuhan | P | UC | Status |
|---|---|---|---|---|
| **LND — Landing Page** | | | | |
| **FR-LND-01** | Halaman landing `/` interaktif (`HeroSection`, canvas `AntigravityGrid`, `FlowSection`, `CompetitionCatalogSection` deck kartu 3D + panah carousel mobile, `PartnerSection`, `Footer`) beserta transisi scroll non-repetitif. | M | — | **Live** |
| **FR-LND-02** | Section `Team360Section` ("Tim Kami") dengan turntable 96-frame WebP (`useTurntable360`), intro/outro WebM di desktop (`>= 768px`), dan mode pose `*_depan.webp` + orbit canvas 360° ringan di mobile (`< 768px`). | S | — | **Live** |
| **FR-LND-03** | Navigasi landing sticky (`Navbar.jsx`) di desktop + *Expandable Section Pill* & *Numberless Vertical Stepper* di mobile (`< md`). | M | — | **Live** |
| **AUTH — Autentikasi & Akun Mandiri** | | | | |
| **FR-AUTH-01** | Login email + password dengan rate limit 5x/15 mnt (`HTTP 429`), cek `is_active`, dan redirect sesuai role (`admin`, `vendor`, `student`). | M | `UC-01` | **Live** |
| **FR-AUTH-02** | Logout menghapus sesi aktif & meregenerasi CSRF token. | M | `UC-01` | **Live** |
| **FR-AUTH-03** | Self-register Mahasiswa (`AuthPortal.jsx` → `StudentRegisterController`): input nama, email, NIM, prodi, fakultas, angkatan, password dengan validasi unik NIM & email. | M | `UC-01` | **Prototype / Target Backend** |
| **USR — Kelola Akun Pengguna (Admin)** | | | | |
| **FR-USR-01** | Admin melihat daftar akun (`mahasiswa`, `vendor`, `admin`), mencari, dan memfilter berdasarkan role & paginasi (`5/10/20/25/50`). | M | `UC-02` | **Live** |
| **FR-USR-02** | Admin membuat & memperbarui akun beserta profil Mahasiswa (`nim`, `prodi`, `fakultas`, `angkatan`), mereset password, dan toggle `is_active` (dengan guard Admin & penolakan role `dosen`). | M | `UC-02` | **Live** |
| **VND — Vendor & OTP Email** | | | | |
| **FR-VND-01** | Self-register Vendor (`nama`, `nama_organisasi`, `email`, `telepon +62`, `password`) dengan normalisasi & pengiriman OTP Email 6 digit. | M | `UC-05` | **Live** |
| **FR-VND-02** | Verifikasi kode OTP 6 digit (hash & expiry 10 menit) serta kirim ulang OTP dengan cooldown 60 detik (`HTTP 429`). | M | `UC-05` | **Live** |
| **FR-VND-03** | Vendor melengkapi & mengubah profil organisasi (`tipe_organisasi`, `deskripsi`, `tautan_website`, `email_kontak`, `telepon_kontak`, `logo` JPG/PNG/WebP ≤ 1 MB). | M | `UC-06` | **Live** |
| **CMP — Lomba & Moderasi** | | | | |
| **FR-CMP-01** | Vendor membuat, mengedit, mengarsipkan, dan memublikasikan ulang post lomba (5 kategori baku, 4 input jadwal WIB, URL `https://`, min/max tim `1–10`, poster ≤ 2 MB). | M | `UC-07` | **Live** |
| **FR-CMP-02** | Admin memoderasi seluruh post lomba: edit detail, ubah status `published/archived`, *soft delete* (`removed` + alasan min 10 kar), dan pulihkan (`restore`) ke `archived`. | M | `UC-03` | **Live** |
| **FR-CMP-03** | Katalog lomba Portal Mahasiswa: cari/filter kata kunci, kategori, jumlah tim; urut deadline terdekat; tampilkan detail lomba + tautan eksternal Vendor. | M | `UC-08` | **Prototype / Target Backend** |
| **FR-CMP-04** | Fitur Bookmark lomba (simpan/hapus favorit) agar mudah diakses ulang oleh Mahasiswa. | S | `UC-08` | **Prototype / Target Backend** |
| **PRF — Profil Mahasiswa** | | | | |
| **FR-PRF-01** | Mahasiswa melihat profil akademik hanya-baca (`nim`, `prodi`, `fakultas`, `angkatan`) dan mengelola portofolio (`bio`, `skills`, `portfolio_links`). | M | `UC-08` | **Prototype / Target Backend** |
| **TEAM — Kolaborasi Tim** | | | | |
| **FR-TEAM-01** | Mahasiswa membuat tim baru (`team_code` unik, otomatis jadi Leader) dan bergabung ke tim `open` lewat daftar tim atau kode tim (`< 10` anggota). | M | `UC-09` | **Prototype / Target Backend** |
| **FR-TEAM-02** | Leader mengatur status rekrutmen tim (`open`/`closed`) dan mengeluarkan (`Kick`) member; Member dapat keluar (`Leave`); Leader diblokir `Leave` bila masih ada member lain. | M | `UC-10` | **Prototype / Target Backend** |
| **REG — Registrasi Lomba** | | | | |
| **FR-REG-01** | Leader mendaftarkan tim ke lomba aktif (`registered`), memvalidasi kuota `min_team_size..max_team_size`, menyimpan `member_snapshot`, lalu membuka tautan resmi Vendor. | M | `UC-10` | **Prototype / Target Backend** |
| **FR-REG-02** | Leader dapat membatalkan catatan registrasi (`registered → cancelled`); Admin dapat memantau seluruh registrasi & `member_snapshot` via `/admin/registrations`. | M | `UC-04`, `UC-10` | **Monitor Admin: Live** · **Batal Leader: Target Backend** |

---

## 9. Kebutuhan Non-Fungsional (NFR)

| ID | Kebutuhan | Target / Ukuran Uji | P |
|---|---|---|---|
| **NFR-SEC-01** | Setiap rute terproteksi menerapkan Role Middleware (`admin`, `vendor`, `student`) + Laravel Policy (`CompetitionPolicy`) sehingga akses lintas role/pemilik mengembalikan `HTTP 403`. | Tes otorisasi 403 di PHPUnit Feature Test | M |
| **NFR-SEC-02** | Proteksi CSRF aktif pada seluruh form Inertia/Laravel; teks input pengguna di-escape oleh React & Blade untuk mencegah XSS. | Uji input karakter HTML/script aman | M |
| **NFR-SEC-03** | Validasi berkas unggahan (poster lomba `jpg,jpeg,png,webp` ≤ 2 MB; logo vendor `jpg,jpeg,png,webp` ≤ 1 MB; tolak SVG). | Uji penolakan MIME SVG & file melebihi batas di PHPUnit | M |
| **NFR-SEC-04** | Rate limit login `5x/15 menit` dan resend OTP `60 detik` mengembalikan `HTTP 429`. Password & OTP selalu disimpan ter-hash (`Hash::make`). | Uji batas percobaan di `AuthTest` & `VendorAuthOtpTest` | M |
| **NFR-SEC-05** | Produksi wajib HTTPS, `APP_DEBUG=false`, dan cookie sesi `Secure` + `HttpOnly`. | Checklist sebelum go-live | M |
| **NFR-PERF-01** | Halaman landing & portal menjaga zero layout shift/overflow dan animasi compositor-friendly (`transform`, `opacity`, `clip-path`). | Audit viewport & DevTools | S |
| **NFR-PERF-02** | Paginasi daftar katalog (`12` item/halaman) dan daftar panel Admin (`20` default, opsi `5–50`). | Uji paginasi & filter query string | M |
| **NFR-COMP-01** | Responsif bersih mulai lebar `360px`/`375px` (mobile) hingga `1920px` (desktop) dengan `0` horizontal overflow; mobile memakai Floating Bottom Navigation Pill. | Verifikasi browser `375x812` & `1440x900` | M |
| **NFR-COMP-02** | Zona waktu penyimpanan UTC, evaluasi deadline & label tampilan WIB (`Asia/Jakarta`). | Uji format label & validasi waktu WIB | M |
| **NFR-TEST-01** | `composer test` (PHPUnit 12) dan `npm run build` (Vite 8) harus lulus 100% sebelum merge ke `main`. Saat ini **35 tests (188 assertions)** lulus. | `composer test` + `npm run build` hijau | M |

---

## 10. Rancangan Data Model (Sinkron dengan Migrasi Aktual)

### 10.1 Skema Relasional Aktual & Target

#### A. 7 Tabel Sudah Dimigrasi & Aktif (`database/migrations/2026_11_27_000001..000008`)

1. **`users`**
   - `id`, `name`, `email` (unik), `role` (`student | vendor | admin`, default `student`), `phone` (`varchar(20)`, unik, nullable), `is_active` (boolean, default `true`), `otp_verified_at` (timestamp, nullable), `organization_name` (nullable), `email_verified_at` (nullable), `password`, `remember_token`, `created_at`, `updated_at`.
2. **`student_profiles`**
   - *Kolom Live:* `id`, `user_id` (FK unik → `users.id`, cascade delete), `nim` (`varchar(20)`, unik), `prodi`, `fakultas`, `angkatan` (`unsignedSmallInteger`), `created_at`, `updated_at`.
   - *Ekstensi Target Sprint Mahasiswa:* `bio` (text, nullable), `skills` (JSON, nullable), `portfolio_links` (JSON, nullable).
3. **`vendor_profiles`**
   - `id`, `user_id` (FK unik → `users.id`, cascade delete), `organization_name`, `organization_type` (`komunitas | himpunan | perusahaan | instansi | lainnya`, default `komunitas`), `description` (nullable), `website_url` (nullable), `contact_email` (nullable), `contact_phone` (`varchar(25)`, nullable), `logo_path` (nullable), `is_profile_complete` (boolean, default `false`), `created_at`, `updated_at`.
4. **`otp_verifications`**
   - `id`, `user_id` (FK → `users.id`, cascade delete), `otp_hash`, `expires_at`, `last_sent_at` (nullable), `attempts` (`unsignedTinyInteger`, default `0`), `verified_at` (nullable), `created_at`, `updated_at`.
5. **`competitions`**
   - `id`, `user_id` (FK → `users.id`, nullOnDelete), `title`, `category` (5 kategori baku), `description` (text, nullable), `registration_url` (nullable), `poster_path` (nullable), `min_team_size` (`unsignedTinyInteger`, default `1`), `max_team_size` (`unsignedTinyInteger`, default `3`), `requires_advisor` (boolean, **fixed `false`** di V3.0), `start_at` (timestamp, nullable), `deadline_at` (timestamp), `status` (`published | archived | removed`, default `published`), `removed_reason` (text, nullable), `removed_at` (timestamp, nullable), `created_at`, `updated_at`.
6. **`teams`**
   - *Kolom Live:* `id`, `name`, `team_code` (unik), `leader_id` (FK → `users.id`, nullOnDelete), `created_at`, `updated_at`.
   - *Ekstensi Target Sprint Mahasiswa:* `member_status` (`open | closed`, default `open`), `description` (text, nullable), `needed_skills` (JSON, nullable).
7. **`competition_registrations`**
   - `id`, `competition_id` (FK → `competitions.id`, cascadeOnDelete), `team_id` (FK → `teams.id`, cascadeOnDelete), `status` (`registered | cancelled`, default `registered`), `member_snapshot` (JSON), `created_at`, `updated_at`.

#### B. 2 Tabel Target Tahap Integrasi Backend Mahasiswa

8. **`team_members`** *(Target Backend Mahasiswa)*
   - `id`, `team_id` (FK → `teams.id`, cascadeOnDelete), `user_id` (FK → `users.id`, cascadeOnDelete), `role` (`leader | member`), `joined_at`, `created_at`, `updated_at` — **unik (`team_id`, `user_id`)**.
9. **`competition_bookmarks`** *(Target Backend Mahasiswa)*
   - `id`, `user_id` (FK → `users.id`, cascadeOnDelete), `competition_id` (FK → `competitions.id`, cascadeOnDelete), `created_at` — **unik (`user_id`, `competition_id`)**.

### 10.2 Constraint Integritas

| ID | Constraint |
|---|---|
| **DB-01** | `users.email` unik; `users.phone` unik (nullable); `student_profiles.nim` unik; `teams.team_code` unik. |
| **DB-02** | `competitions`: `1 <= min_team_size <= max_team_size <= 10`; `deadline_at > start_at`; `requires_advisor = false` untuk V3.0. |
| **DB-03** | *(Target Mahasiswa)* `team_members` unik pada (`team_id`, `user_id`); `teams.leader_id` selalu tercatat dengan `role = leader` pada `team_members`. |
| **DB-04** | *(Target Mahasiswa)* `competition_bookmarks` unik pada (`user_id`, `competition_id`). |

### 10.3 Aturan Validasi Data & Berkas Aktual

| Field | Wajib | Tipe & Batas Aktual | Sumber Validasi |
|---|---|---|---|
| `users.name` | Ya | String, max `120–255` karakter | `StoreUserRequest`, `VendorRegisterController` |
| `users.email` | Ya | Email valid, max `150–255` karakter, unik di `users.email` | `StoreUserRequest`, `VendorRegisterController` |
| `users.phone` | Vendor: Ya · Admin: Opsional | Format E.164 `+62` (`9–13` digit di Admin; `8–13` digit di Vendor), unik di `users.phone` | `StoreUserRequest`, `VendorRegisterController` |
| `users.password` | Ya | Minimal `8` karakter (`confirmed` pada self-register Vendor), di-hash | `StoreUserRequest`, `VendorRegisterController` |
| `student.nim` | Ya (Mahasiswa) | `5–20` karakter alfanumerik, unik di `student_profiles.nim` | `StoreUserRequest` |
| `student.prodi`, `fakultas`, `angkatan` | Ya (Mahasiswa) | String max `255` / integer `2000–2100` | `StoreUserRequest` |
| `student.bio`, `skills`, `portfolio_links` *(TP)* | Tidak | Bio ≤ `500` kar; ≤ `15` skill tag; ≤ `10` URL `https://` | Target Backend Mahasiswa |
| `vendor.nama_organisasi`, `tipe_organisasi`, `deskripsi` | Ya | Nama ≤ `150`; enum (`komunitas`, `himpunan`, `perusahaan`, `instansi`, `lainnya`); deskripsi ≤ `2.000` | `VendorProfileController` |
| `vendor.tautan_website`, `email_kontak`, `telepon_kontak` | Website: Tidak · Kontak: Ya | URL `https://` ≤ `255`; email ≤ `150`; `+62[0-9]{8,13}` | `VendorProfileController` |
| `vendor.logo` | Opsional saat edit | File `jpg, jpeg, png, webp`, **≤ 1 MB** (`max:1024`), SVG ditolak | `VendorProfileController` |
| `competition.judul`, `kategori`, `deskripsi` | Ya | Judul ≤ `180`; enum 5 kategori baku; deskripsi ≤ `5.000` | `VendorCompetitionController` |
| `competition.tautan_pendaftaran` | Ya | URL valid berawalan `https://`, ≤ `255` | `VendorCompetitionController` |
| `competition.poster` | Opsional | File `jpg, jpeg, png, webp`, **≤ 2 MB** (`max:2048`) | `VendorCompetitionController` |
| Jadwal mulai & akhir | Ya | 4 input (`Y-m-d` & `H:i` WIB), `deadline_at > start_at`, wajib masa depan saat `published` | `VendorCompetitionController` |
| `min_anggota`, `max_anggota` | Ya | Integer `1 ≤ min_anggota ≤ max_anggota ≤ 10` | `VendorCompetitionController` |
| `removed_reason` (Soft Delete Admin) | Ya | String `10–1.000` karakter | `CompetitionModerationController` |

---

## 11. Use Case & Skenario (10 UC Inti)

### 11.1 Daftar Use Case & Pemetaan Diagram (1:1)

| UC | Nama | Aktor Primer | Status Implementasi | Activity | Sequence |
|---|---|---|---|---|---|
| **UC-01** | Login, Logout & Registrasi Mandiri Mahasiswa | Semua role (`student`, `vendor`, `admin`) | Login/Logout **Live** · Self-Register Mahasiswa **Prototype** | `AD-01` | `SD-01` |
| **UC-02** | Kelola Akun Pengguna (`student`, `vendor`, `admin`) | Admin | **Live** | `AD-02` | `SD-02` |
| **UC-03** | Moderasi Post Lomba | Admin | **Live** | `AD-03` | `SD-03` |
| **UC-04** | Pantau Pendaftaran Lomba Tim | Admin | **Live** | `AD-04` | `SD-04` |
| **UC-05** | Registrasi Vendor & Verifikasi OTP Email | Vendor | **Live** | `AD-05` | `SD-05` |
| **UC-06** | Lengkapi & Ubah Profil Vendor | Vendor | **Live** | `AD-06` | `SD-06` |
| **UC-07** | Kelola Post Lomba | Vendor | **Live** | `AD-07` | `SD-07` |
| **UC-08** | Kelola Portofolio, Bookmark & Katalog Lomba | Mahasiswa | **Prototype / Target Backend** | `AD-08` | `SD-08` |
| **UC-09** | Buat & Gabung Tim | Mahasiswa | **Prototype / Target Backend** | `AD-09` | `SD-09` |
| **UC-10** | Kelola Keanggotaan & Daftar Lomba | Leader; Member | **Prototype / Target Backend** | `AD-10` | `SD-10` |

### 11.2 Skenario & Acceptance Criteria

#### UC-01 Login, Logout & Registrasi Mandiri Mahasiswa — MUST
* **Aktor:** Mahasiswa, Vendor, Admin.
* **Utama (Login/Logout):** (1) Pengguna memasukkan email & password di `/login`. (2) Sistem memeriksa rate limit (5x/15 mnt), kecocokan hash password, dan `is_active`. (3) Admin diarahkan ke `/admin/dashboard`, Vendor ke `/vendor/competitions` (atau `/vendor/verify-otp` / `/vendor/profile` via middleware), Mahasiswa ke portal/beranda. (4) `POST /logout` menghancurkan sesi dan mengarahkan ke `/login`.
* **Alt (Self-Register Mahasiswa — Target Backend):** Tamu memilih peran `MAHASISWA` → membuka form `Daftar Mahasiswa` (`nama`, `email`, `nim`, `prodi`, `fakultas`, `angkatan`, `password`) → sistem memvalidasi keunikan `email` & `nim`, membuat record `users` (`role = student`) + `student_profiles`, lalu mengarahkan ke dashboard/portal Mahasiswa.
* **AC:**
  * `AC-UC01-01` *Given* akun aktif dengan kredensial valid, *When* login, *Then* diarahkan ke halaman sesuai role (`admin` / `vendor` / `student`).
  * `AC-UC01-02` *Given* 5 kali gagal login berturut-turut, *When* mencoba lagi, *Then* dikembalikan `HTTP 429`.
  * `AC-UC01-03` *Given* akun `is_active = false`, *When* login, *Then* ditolak dengan pesan `"Akun tidak aktif, hubungi Admin"`.
  * `AC-UC01-04` *Given* NIM atau email sudah terdaftar pada self-register Mahasiswa, *When* submit, *Then* ditolak dengan error validasi per field.

#### UC-02 Kelola Akun Pengguna — MUST *(Live)*
* **Aktor:** Admin.
* **Utama:** (1) Admin membuka `/admin/users` (filter peran `semua|mahasiswa|vendor|admin`, pencarian teks, paginasi). (2) Admin menambah/mengedit akun; bila peran `mahasiswa`, wajib isi `nim`, `prodi`, `fakultas`, `angkatan`. (3) Admin dapat mereset password dan melakukan `toggle-active`.
* **Pengecualian:** Role `dosen` ditolak validation rule `peran.in`; NIM/email/HP duplikat ditolak; Admin tidak dapat menonaktifkan dirinya sendiri atau Admin aktif terakhir; non-Admin mendapat `HTTP 403`.
* **AC:**
  * `AC-UC02-01` *Given* Admin mengirim `peran = dosen`, *When* disimpan, *Then* gagal validasi (ditolak).
  * `AC-UC02-02` *Given* Admin membuat akun `mahasiswa` valid, *Then* record `users` dan `student_profiles` tersimpan atomik dalam DB transaction.
  * `AC-UC02-03` *Given* Admin menonaktifkan dirinya sendiri atau Admin aktif terakhir, *Then* ditolak.

#### UC-03 Moderasi Post Lomba — MUST *(Live)*
* **Aktor:** Admin.
* **Utama:** Admin membuka `/admin/competitions`, memfilter `status|kategori|cari`, mengedit metadata/jadwal lomba, mengubah status `published ↔ archived`, melakukan soft delete (`removed` dengan `alasan_hapus` 10–1.000 karakter), atau memulihkan (`restore`) post `removed` menjadi `archived`.
* **AC:**
  * `AC-UC03-01` *Given* lomba berstatus `removed`, *When* Admin mengubah status langsung via PATCH status tanpa restore, *Then* ditolak; harus lewat `restore` ke `archived`.
  * `AC-UC03-02` *Given* Admin menghapus lomba dengan alasan `< 10` karakter, *Then* ditolak validasi.

#### UC-04 Pantau Pendaftaran Lomba Tim — MUST *(Live)*
* **Aktor:** Admin.
* **Utama:** Admin membuka `/admin/registrations`, memfilter status (`semua | registered | cancelled`) dan kata kunci (nama tim, kode tim, judul lomba), lalu membuka drawer detail untuk melihat daftar `member_snapshot` dan waktu pendaftaran (WIB).
* **AC:**
  * `AC-UC04-01` *Given* ada registrasi tim di database, *When* Admin membuka `/admin/registrations`, *Then* tampil tim, kode tim, judul lomba, status (`registered`/`cancelled`), serta rincian `member_snapshot`.

#### UC-05 Registrasi Vendor & Verifikasi OTP Email — MUST *(Live)*
* **Aktor:** Vendor; Sistem Email/SMTP.
* **Utama:** Vendor mendaftar di `/vendor/register` (`nama`, `nama_organisasi`, `email`, `telepon +62`, `password confirmed`) → sistem menyimpan user + `vendor_profiles` awal + hash OTP 6 digit (`expires_at` +10 mnt) dan mengirim email OTP → Vendor login & memasukkan OTP di `/vendor/verify-otp` → `otp_verified_at` terisi dan diarahkan ke `/vendor/profile`.
* **Alt:** Kirim ulang OTP di `/vendor/resend-otp` setelah jeda 60 detik.
* **AC:**
  * `AC-UC05-01` *Given* OTP valid & belum kedaluwarsa, *When* verifikasi, *Then* `otp_verified_at` terisi dan redirect ke profil Vendor.
  * `AC-UC05-02` *Given* resend OTP < 60 detik, *Then* `HTTP 429`.

#### UC-06 Lengkapi & Ubah Profil Vendor — MUST *(Live)*
* **Aktor:** Vendor (OTP terverifikasi).
* **Utama:** Vendor membuka `/vendor/profile` dan mengisi `nama_organisasi`, `tipe_organisasi`, `deskripsi`, `tautan_website`, `email_kontak`, `telepon_kontak`, serta mengunggah `logo` (JPG/PNG/WebP ≤ 1 MB) → `is_profile_complete = true`.
* **AC:**
  * `AC-UC06-01` *Given* `is_profile_complete = false`, *When* Vendor mengakses `/vendor/competitions`, *Then* diarahkan kembali ke `/vendor/profile`.
  * `AC-UC06-02` *Given* unggahan logo berformat SVG atau > 1 MB, *Then* ditolak validasi.

#### UC-07 Kelola Post Lomba — MUST *(Live)*
* **Aktor:** Vendor (OTP terverifikasi & profil lengkap).
* **Utama:** Vendor membuka `/vendor/competitions`, membuat atau mengedit lomba dengan judul, 5 kategori baku, deskripsi, `tautan_pendaftaran` (`https://`), 4 input tanggal/waktu mulai & akhir (WIB), `min_anggota` & `max_anggota` (`1–10`), dan poster (≤ 2 MB). Sistem otomatis mengunci `requires_advisor = false`. Vendor dapat mengganti status `published ↔ archived` (publikasi ulang wajib `deadline_at` di masa depan).
* **AC:**
  * `AC-UC07-01` *Given* 4 input jadwal valid (`deadline_at > start_at` di masa depan) dan tautan `https://`, *When* disimpan, *Then* lomba tersimpan dengan `requires_advisor = false`.
  * `AC-UC07-02` *Given* Vendor A mencoba mengedit post Vendor B, *Then* `HTTP 403` (`CompetitionPolicy`).

#### UC-08 Kelola Portofolio, Bookmark & Katalog Lomba — MUST *(Prototype / Target Backend)*
* **Aktor:** Mahasiswa.
* **Utama:** (1) Mahasiswa mengelola `bio`, `skills`, `portfolio_links` (data akademik `nim`/`prodi`/`fakultas`/`angkatan` hanya-baca). (2) Mahasiswa menjelajah katalog lomba (`published` & `deadline_at >= NOW()`), mencari/memfilter kategori & ukuran tim, menyimpan/menghapus Bookmark, serta membuka halaman detail lomba & tautan pendaftaran eksternal Vendor.
* **AC:**
  * `AC-UC08-01` *Given* lomba berstatus `archived`/`removed` atau `deadline_at` sudah lewat, *When* Mahasiswa membuka katalog, *Then* lomba tidak tampil.
  * `AC-UC08-02` *Given* Mahasiswa mengirim field `nim` pada update portofolio, *Then* nilai akademik tidak berubah.

#### UC-09 Buat & Gabung Tim — MUST *(Prototype / Target Backend)*
* **Aktor:** Mahasiswa.
* **Utama:** Mahasiswa membuat tim (`name`, `description`, `needed_skills`) → sistem menghasilkan `team_code` unik dan menetapkan pembuat sebagai `leader`. Atau Mahasiswa bergabung ke tim berstatus `open` lewat daftar tim maupun kode tim (`team_code`) selama anggota `< 10` dan belum menjadi anggota tim tersebut.
* **AC:**
  * `AC-UC09-01` *Given* tim `closed` atau sudah berisi 10 anggota, *When* Mahasiswa bergabung via `team_code`, *Then* ditolak.

#### UC-10 Kelola Keanggotaan & Daftar Lomba — MUST *(Prototype / Target Backend)*
* **Aktor:** Leader; Member.
* **Utama:** (1) Leader mengubah `member_status` (`open`/`closed`) dan mengeluarkan (`Kick`) member; Member dapat keluar (`Leave`) dari tim (Leader dilarang keluar selama masih ada member). (2) Leader memilih tim dan klik **Daftar Lomba** pada lomba aktif → sistem memvalidasi jumlah anggota (`min_team_size..max_team_size`) dan mencegah duplikasi pendaftaran aktif tim pada lomba yang sama → sistem menyimpan `competition_registrations` berstatus `registered` beserta `member_snapshot` dan menampilkan tombol menuju `registration_url` Vendor. (3) Leader dapat membatalkan pencatatan registrasi (`registered → cancelled`).
* **AC:**
  * `AC-UC10-01` *Given* Leader dengan jumlah anggota tim memenuhi `min_team_size..max_team_size` dan lomba aktif, *When* daftar lomba, *Then* tercatat sebagai `registered` dengan `member_snapshot` utuh (tanpa alur dosen/surat tugas).
  * `AC-UC10-02` *Given* perubahan member setelah pendaftaran lomba, *Then* `member_snapshot` pendaftaran sebelumnya tetap sama.

---

## 12. Diagram UML (Mermaid — Selaras 1:1 dengan Ruang Lingkup V3.0)

### 12.1 Use Case Diagram (3 Aktor Utama)

```mermaid
flowchart LR
    Admin["Admin Kemahasiswaan"]
    Vendor["Vendor / Penyelenggara"]
    Student["Mahasiswa"]
    Leader["Leader (Mahasiswa)"]
    Member["Member (Mahasiswa)"]
    SMTP["Layanan Email / SMTP OTP"]

    Leader -- "is a" --> Student
    Member -- "is a" --> Student

    subgraph Calo["Sistem Platform CaLo (V3.0)"]
        UC01(["UC-01 Login, Logout & Daftar Mahasiswa"])
        UC02(["UC-02 Kelola Akun Pengguna"])
        UC03(["UC-03 Moderasi Post Lomba"])
        UC04(["UC-04 Pantau Pendaftaran Lomba"])
        UC05(["UC-05 Registrasi Vendor & OTP Email"])
        UC06(["UC-06 Lengkapi Profil Vendor"])
        UC07(["UC-07 Kelola Post Lomba"])
        UC08(["UC-08 Portofolio, Bookmark & Katalog"])
        UC09(["UC-09 Buat & Gabung Tim"])
        UC10(["UC-10 Kelola Tim & Daftar Lomba"])
    end

    Admin --> UC01 & UC02 & UC03 & UC04
    Vendor --> UC01 & UC05 & UC06 & UC07
    Student --> UC01 & UC08 & UC09
    Leader --> UC10
    Member --> UC10
    UC05 --- SMTP
```

### 12.2 Activity Diagrams (10 Diagram — 1:1 dengan UC-01 s.d. UC-10)

#### AD-01 Login, Logout & Registrasi Mandiri Mahasiswa (UC-01)

```mermaid
flowchart TD
    subgraph LU["Pengguna / Tamu"]
        U1(["Mulai"]) --> U0{"Pilih alur"}
        U2["Masukkan email & kata sandi"]
        U2B["Isi form Daftar Mahasiswa (nama, email, NIM, prodi, fakultas, angkatan, sandi)"]
        U3["Klik Logout"]
    end
    subgraph LS["Sistem CaLo"]
        S1{"Terkena rate limit 5x/15 mnt?"}
        S2{"Kredensial valid & is_active = true?"}
        S3{"Vendor belum verifikasi OTP?"}
        S4["Buat sesi & arahkan ke dashboard per role"]
        S5["Hapus sesi & arahkan ke /login"]
        SR1{"Email & NIM unik serta valid?"}
        SR2["Buat user (student) + student_profiles & login"]
        E1["Tolak: HTTP 429 / galat login"]
        E2["Arahkan ke /vendor/verify-otp"]
        E3["Tampilkan error validasi per field"]
        END1(["Selesai"])
    end

    U0 -- "Login" --> U2 --> S1
    S1 -- "Ya" --> E1 --> END1
    S1 -- "Tidak" --> S2
    S2 -- "Tidak" --> E1 --> U2
    S2 -- "Ya" --> S3
    S3 -- "Ya" --> E2 --> END1
    S3 -- "Tidak" --> S4 --> U3 --> S5 --> END1
    U0 -- "Daftar Mahasiswa" --> U2B --> SR1
    SR1 -- "Tidak" --> E3 --> U2B
    SR1 -- "Ya" --> SR2 --> END1
```

#### AD-02 Kelola Akun Pengguna Admin (UC-02)

```mermaid
flowchart TD
    subgraph LA["Admin"]
        A1(["Mulai"]) --> A2{"Pilih aksi akun"}
        A3["Isi data akun + peran (mahasiswa / vendor / admin)"]
        A4["Pilih akun target (reset sandi / toggle aktif)"]
    end
    subgraph LS["Sistem"]
        S1{"Peran valid (bukan dosen) & email/HP/NIM unik?"}
        S2["Transaksi: simpan users + student_profiles (jika mahasiswa)"]
        S3{"Menonaktifkan diri sendiri / Admin aktif terakhir?"}
        S4["Perbarui status aktif atau reset password"]
        E1["Tampilkan galat validasi per field"]
        E2["Tolak aksi penonaktifan"]
        END1(["Selesai"])
    end

    A2 -- "Tambah / Ubah" --> A3 --> S1
    S1 -- "Tidak" --> E1 --> A3
    S1 -- "Ya" --> S2 --> END1
    A2 -- "Reset / Nonaktif" --> A4 --> S3
    S3 -- "Ya" --> E2 --> END1
    S3 -- "Tidak" --> S4 --> END1
```

#### AD-03 Moderasi Post Lomba Admin (UC-03)

```mermaid
flowchart TD
    subgraph LA["Admin"]
        A1(["Mulai"]) --> A2["Cari & filter daftar semua post lomba"]
        A2 --> A3{"Pilih aksi moderasi"}
        A4["Edit detail & jadwal post"]
        A5["Isi alasan hapus min. 10 karakter"]
        A6["Ubah status (published/archived) atau Pulihkan"]
    end
    subgraph LS["Sistem"]
        S1{"Input valid?"}
        S2["Simpan perubahan post"]
        S3["Set status removed, removed_reason & removed_at"]
        S4["Perbarui status (published / archived)"]
        E1["Tampilkan galat validasi"]
        END1(["Selesai"])
    end

    A3 -- "Edit" --> A4 --> S1
    S1 -- "Tidak" --> E1 --> A4
    S1 -- "Ya" --> S2 --> END1
    A3 -- "Soft Delete" --> A5 --> S3 --> END1
    A3 -- "Status / Restore" --> A6 --> S4 --> END1
```

#### AD-04 Pantau Pendaftaran Lomba Tim Admin (UC-04)

```mermaid
flowchart TD
    subgraph LA["Admin"]
        A1(["Mulai"]) --> A2["Buka /admin/registrations"]
        A2 --> A3["Filter status (semua/registered/cancelled) & cari tim/lomba"]
        A3 --> A4["Klik baris registrasi"]
    end
    subgraph LS["Sistem"]
        S1["Query competition_registrations + team + competition"]
        S2["Tampilkan detail registrasi & member_snapshot pada drawer"]
        END1(["Selesai"])
    end

    A3 --> S1 --> A4 --> S2 --> END1
```

#### AD-05 Registrasi Vendor & Verifikasi OTP Email (UC-05)

```mermaid
flowchart TD
    subgraph LV["Vendor"]
        V1(["Mulai"]) --> V2["Isi nama, organisasi, email, HP (+62), sandi"]
        V3["Masukkan kode OTP 6 digit"]
        V4["Klik Kirim Ulang OTP"]
    end
    subgraph LS["Sistem"]
        S1{"Format valid & email unik?"}
        S2["Simpan user, vendor_profiles & hash OTP (10 mnt), kirim email SMTP"]
        S3{"OTP cocok & belum kedaluwarsa?"}
        S4["Set otp_verified_at & verified_at → arahkan ke Profil Vendor"]
        S5{"Cooldown 60 detik sudah lewat?"}
        E1["Tampilkan galat validasi"]
        E2["Tolak: OTP salah / kedaluwarsa"]
        E3["Tolak: HTTP 429 tunggu cooldown"]
        END1(["Selesai"])
    end

    V2 --> S1
    S1 -- "Tidak" --> E1 --> V2
    S1 -- "Ya" --> S2 --> V3 --> S3
    S3 -- "Ya" --> S4 --> END1
    S3 -- "Tidak" --> E2 --> V3
    V4 --> S5
    S5 -- "Tidak" --> E3 --> V3
    S5 -- "Ya" --> S2
```

#### AD-06 Lengkapi & Ubah Profil Vendor (UC-06)

```mermaid
flowchart TD
    subgraph LV["Vendor"]
        V1(["Mulai"]) --> V2["Buka /vendor/profile"]
        V2 --> V3["Isi organisasi, tipe, deskripsi, website, kontak & unggah logo"]
    end
    subgraph LS["Sistem"]
        S1{"Semua field wajib valid & logo JPG/PNG/WebP <= 1 MB?"}
        S2["Simpan logo & vendor_profiles, set is_profile_complete = true"]
        E1["Tampilkan galat validasi"]
        END1(["Siap kelola post lomba"])
    end

    V3 --> S1
    S1 -- "Tidak" --> E1 --> V3
    S1 -- "Ya" --> S2 --> END1
```

#### AD-07 Kelola Post Lomba Vendor (UC-07)

```mermaid
flowchart TD
    subgraph LV["Vendor"]
        V1(["Mulai"]) --> V2{"Pilih aksi post"}
        V3["Isi judul, 5 kategori, deskripsi, link https, 4 input jadwal WIB, min/max tim, poster"]
        V4["Klik Arsipkan / Publikasikan Ulang"]
    end
    subgraph LS["Sistem"]
        S0{"OTP terverifikasi & is_profile_complete?"}
        S1{"Valid, poster <= 2 MB, deadline > start_at, min <= max <= 10?"}
        S2["Simpan post (requires_advisor = false)"]
        S3{"Publikasi ulang: deadline_at > now?"}
        S4["Update status post (archived / published)"]
        E0["Redirect ke verify-otp / profile"]
        E1["Tampilkan galat validasi"]
        E2["Tolak: batas waktu sudah lewat"]
        END1(["Selesai"])
    end

    V2 --> S0
    S0 -- "Tidak" --> E0 --> END1
    S0 -- "Ya" --> V3
    V2 -- "Ubah Status" --> V4 --> S3
    V3 --> S1
    S1 -- "Tidak" --> E1 --> V3
    S1 -- "Ya" --> S2 --> END1
    S3 -- "Tidak" --> E2 --> END1
    S3 -- "Ya" --> S4 --> END1
```

#### AD-08 Portofolio, Bookmark & Katalog Lomba Mahasiswa (UC-08)

```mermaid
flowchart TD
    subgraph LM["Mahasiswa"]
        M1(["Mulai"]) --> M2{"Pilih fitur"}
        M3["Edit bio, skills, portfolio_links"]
        M4["Cari/filter katalog atau buka Bookmark"]
        M5["Buka detail lomba / klik tautan pendaftaran Vendor"]
    end
    subgraph LS["Sistem"]
        S1{"Validasi bio/skill/URL https lolos?"}
        S2["Simpan portofolio (field akademik tetap hanya-baca)"]
        S3["Query lomba published & deadline_at >= NOW()"]
        S4["Tampilkan katalog (12/hal), bookmark & halaman detail"]
        E1["Tampilkan galat validasi"]
        END1(["Selesai"])
    end

    M2 -- "Portofolio" --> M3 --> S1
    S1 -- "Tidak" --> E1 --> M3
    S1 -- "Ya" --> S2 --> END1
    M2 -- "Katalog / Bookmark" --> M4 --> S3 --> S4 --> M5 --> END1
```

#### AD-09 Buat & Gabung Tim (UC-09)

```mermaid
flowchart TD
    subgraph LM["Mahasiswa"]
        M1(["Mulai"]) --> M2{"Pilih aksi"}
        M3["Isi nama tim, deskripsi, needed skills"]
        M4["Pilih tim open dari daftar atau input team_code"]
    end
    subgraph LS["Sistem"]
        S1{"Nama tim valid?"}
        S2["Transaksi: buat team_code unik, simpan teams (open) & set Leader"]
        S3{"Tim open, anggota < 10, belum tergabung?"}
        S4["Tambahkan ke team_members sebagai member"]
        E1["Tampilkan galat validasi"]
        E2["Tolak: tim closed, penuh, atau sudah tergabung"]
        END1(["Selesai"])
    end

    M2 -- "Create Team" --> M3 --> S1
    S1 -- "Tidak" --> E1 --> M3
    S1 -- "Ya" --> S2 --> END1
    M2 -- "Join Team" --> M4 --> S3
    S3 -- "Tidak" --> E2 --> END1
    S3 -- "Ya" --> S4 --> END1
```

#### AD-10 Kelola Keanggotaan & Daftar Lomba (UC-10)

```mermaid
flowchart TD
    subgraph LL["Leader / Member"]
        L1(["Mulai"]) --> L2{"Pilih aksi"}
        L3["Leader: Open/Close tim atau Kick member"]
        L4["Pengguna: Leave tim"]
        L5["Leader: Daftar Lomba (atau Batalkan registrasi)"]
    end
    subgraph LS["Sistem"]
        S1{"Adalah Leader tim?"}
        S2["Update member_status atau hapus member"]
        S3{"Leader dengan member lain masih ada?"}
        S4["Hapus keanggotaan (snapshot lama tetap)"]
        S5{"Lomba aktif, jumlah anggota min..max, belum terdaftar?"}
        S6["Simpan competition_registrations (status = registered, member_snapshot)"]
        S7["Tampilkan tombol tautan pendaftaran resmi Vendor"]
        E1["Tolak: HTTP 403 / pesan penolakan"]
        END1(["Selesai"])
    end

    L2 -- "Kelola Tim" --> L3 --> S1
    S1 -- "Tidak" --> E1 --> END1
    S1 -- "Ya" --> S2 --> END1
    L2 -- "Leave" --> L4 --> S3
    S3 -- "Ya" --> E1 --> END1
    S3 -- "Tidak" --> S4 --> END1
    L2 -- "Daftar Lomba" --> L5 --> S5
    S5 -- "Tidak" --> E1 --> END1
    S5 -- "Ya" --> S6 --> S7 --> END1
```

### 12.3 Sequence Diagrams (10 Diagram — 1:1 dengan UC-01 s.d. UC-10)

#### SD-01 Login, Logout & Registrasi Mandiri Mahasiswa (UC-01)

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna
    participant App as Sistem CaLo
    participant DB as Database

    alt Login
        Pengguna->>App: POST /login (email, kata_sandi)
        App->>App: Cek rate limit (5x / 15 mnt per email+IP)
        alt Melebihi batas
            App-->>Pengguna: HTTP 429 Too Many Requests
        else Dalam batas
            App->>DB: Cari user berdasarkan email & cek Hash + is_active
            alt Kredensial salah atau nonaktif
                App-->>Pengguna: Error validasi login / akun tidak aktif
            else Valid
                App-->>Pengguna: Redirect sesuai role (/admin/dashboard, /vendor/competitions, /)
            end
        end
    else Daftar Mandiri Mahasiswa (Target Backend)
        Pengguna->>App: POST /register (nama, email, nim, prodi, fakultas, angkatan, password)
        App->>DB: Validasi keunikan email & nim
        App->>DB: Transaksi simpan users (student) + student_profiles
        App-->>Pengguna: Login & redirect ke /student
    else Logout
        Pengguna->>App: POST /logout
        App-->>Pengguna: Hapus sesi & redirect ke /login
    end
```

#### SD-02 Kelola Akun Pengguna Admin (UC-02)

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant App as UserController
    participant DB as Database

    Admin->>App: POST /admin/users (atau PUT /admin/users/{user})
    App->>App: Cek Role Middleware (admin) & StoreUserRequest (tolak dosen)
    App->>DB: Cek keunikan email, phone, dan nim (jika mahasiswa)
    alt Validasi gagal
        App-->>Admin: Galat validasi per field
    else Valid
        App->>DB: Transaksi simpan/update users + student_profiles
        App-->>Admin: Redirect back dengan flash success
    end
```

#### SD-03 Moderasi Post Lomba Admin (UC-03)

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant App as CompetitionModerationController
    participant DB as Database

    Admin->>App: GET /admin/competitions (filter status/kategori/cari)
    App->>DB: Query competitions + vendor
    App-->>Admin: Render Admin/Competitions/Index
    Admin->>App: PUT / PATCH status / DELETE / PATCH restore
    App->>App: Validasi ModerateCompetitionRequest / alasan_hapus (>= 10 kar)
    App->>DB: Update / soft-delete (removed) / restore (archived)
    App-->>Admin: Status/data lomba diperbarui
```

#### SD-04 Pantau Pendaftaran Lomba Admin (UC-04)

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant App as RegistrationMonitorController
    participant DB as Database

    Admin->>App: GET /admin/registrations (status, cari, per_halaman)
    App->>DB: Query competition_registrations WITH team & competition
    DB-->>App: Daftar registrasi terpaginasi
    App-->>Admin: Render Admin/Registrations/Index (+ member_snapshot di drawer)
```

#### SD-05 Registrasi Vendor & Verifikasi OTP Email (UC-05)

```mermaid
sequenceDiagram
    autonumber
    actor Vendor
    participant App as VendorRegister / OtpController
    participant DB as Database
    participant Mail as OtpSenderInterface (SMTP)

    Vendor->>App: POST /vendor/register (nama, nama_organisasi, email, telepon, password)
    App->>DB: Insert users (vendor) + vendor_profiles + otp_verifications (hash, +10 mnt)
    App->>Mail: send(user, kodeOtp)
    Mail-->>App: Terkirim
    App-->>Vendor: Redirect /vendor/verify-otp
    Vendor->>App: POST /vendor/verify-otp (kode_otp)
    App->>DB: Cocokkan otp_hash & expires_at terbaru
    alt Cocok & aktif
        App->>DB: Update otp_verifications.verified_at & users.otp_verified_at
        App-->>Vendor: Redirect /vendor/profile
    else Salah / kedaluwarsa / resend < 60 dtk
        App-->>Vendor: Error OTP atau HTTP 429 (resend cooldown)
    end
```

#### SD-06 Lengkapi & Ubah Profil Vendor (UC-06)

```mermaid
sequenceDiagram
    autonumber
    actor Vendor
    participant App as VendorProfileController
    participant FS as Public Storage
    participant DB as Database

    Vendor->>App: PUT /vendor/profile (data organisasi, kontak, logo)
    App->>App: Cek vendor.otp & validasi field + logo (JPG/PNG/WebP <= 1 MB)
    alt Validasi gagal
        App-->>Vendor: Galat validasi per field
    else Valid
        App->>FS: Simpan logo ke disk public
        App->>DB: Update vendor_profiles (is_profile_complete = true) & users.organization_name
        App-->>Vendor: Flash success, akses manajemen lomba terbuka
    end
```

#### SD-07 Kelola Post Lomba Vendor (UC-07)

```mermaid
sequenceDiagram
    autonumber
    actor Vendor
    participant App as VendorCompetitionController
    participant FS as Public Storage
    participant DB as Database

    Vendor->>App: POST /vendor/competitions (4 input jadwal WIB, link https, min/max, poster)
    App->>App: Cek vendor.otp + vendor.profile & konversi jadwal WIB -> UTC
    alt Validasi gagal
        App-->>Vendor: Galat validasi per field
    else Valid
        App->>FS: Simpan poster ke competition-posters
        App->>DB: Insert competitions (requires_advisor = false, status = published/archived)
        App-->>Vendor: Post lomba berhasil dibuat
    end
    opt Edit / Ubah Status
        Vendor->>App: PUT atau PATCH /vendor/competitions/{competition}/status
        App->>App: Cek CompetitionPolicy (pemilik)
        App->>DB: Update data atau status (published <-> archived)
        App-->>Vendor: Perubahan disimpan
    end
```

#### SD-08 Portofolio, Bookmark & Katalog Lomba Mahasiswa (UC-08) *(Target Backend)*

```mermaid
sequenceDiagram
    autonumber
    actor Mahasiswa
    participant App as Portal Mahasiswa Controller
    participant DB as Database

    alt Update Portofolio
        Mahasiswa->>App: PUT /student/profil (bio, skills, portfolio_links)
        App->>App: Abaikan perubahan field akademik (nim/prodi/fakultas/angkatan)
        App->>DB: Update student_profiles
        App-->>Mahasiswa: Portofolio tersimpan
    else Jelajah Katalog & Bookmark
        Mahasiswa->>App: GET /student atau POST /student/bookmarks/{id}
        App->>DB: Query competitions WHERE status='published' AND deadline_at >= NOW()
        DB-->>App: Daftar lomba terpaginasi (12/hal) & status bookmark
        App-->>Mahasiswa: Tampilkan katalog, bookmark & tautan resmi Vendor
    end
```

#### SD-09 Buat & Gabung Tim Mahasiswa (UC-09) *(Target Backend)*

```mermaid
sequenceDiagram
    autonumber
    actor Mahasiswa
    participant App as StudentTeamController
    participant DB as Database

    alt Create Team
        Mahasiswa->>App: POST /student/teams (name, description, needed_skills)
        App->>DB: BEGIN transaksi
        App->>DB: Insert teams (team_code unik, open) & team_members (leader)
        App->>DB: COMMIT
        App-->>Mahasiswa: Tim terbentuk beserta team_code
    else Join Team
        Mahasiswa->>App: POST /student/teams/join (team_code atau team_id)
        App->>DB: Cek status open, jumlah anggota < 10, belum tergabung
        alt Syarat gagal
            App-->>Mahasiswa: Tolak dengan pesan spesifik
        else Lolos
            App->>DB: Insert team_members (role = member)
            App-->>Mahasiswa: Berhasil bergabung ke tim
        end
    end
```

#### SD-10 Kelola Keanggotaan & Daftar Lomba (UC-10) *(Target Backend)*

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna as Leader / Member
    participant App as StudentTeam / RegistrationController
    participant DB as Database

    alt Kelola Tim (Open/Close, Kick, Leave)
        Pengguna->>App: PATCH /student/teams/{id}/status atau DELETE members/leave
        App->>DB: Cek kepemilikan Leader / guard Leave
        App->>DB: Update member_status atau hapus baris team_members
        App-->>Pengguna: Keanggotaan tim diperbarui
    else Daftar Lomba (Leader)
        Pengguna->>App: POST /student/registrations (team_id, competition_id)
        App->>DB: Cek Leader, lomba published & belum deadline, anggota min..max, belum registered
        alt Gagal
            App-->>Pengguna: Tolak dengan pesan validasi
        else Lolos
            App->>DB: Insert competition_registrations (status = registered, member_snapshot)
            App-->>Pengguna: Tercatat + arahkan ke registration_url Vendor
        end
    end
```

### 12.4 State Diagrams

#### ST-01 Siklus Status Registrasi Tim (`competition_registrations`)

```mermaid
stateDiagram-v2
    [*] --> registered : Leader daftar lomba (min..max anggota valid)
    registered --> cancelled : Leader batalkan pendaftaran
    cancelled --> [*]
```

#### ST-02 Siklus Status Post Lomba (`competitions`)

```mermaid
stateDiagram-v2
    [*] --> published : Vendor buat post
    published --> archived : Vendor / Admin arsipkan
    archived --> published : Publikasi ulang (deadline_at > now)
    published --> removed : Admin soft delete (removed_reason)
    archived --> removed : Admin soft delete (removed_reason)
    removed --> archived : Admin pulihkan (restore)
```

### 12.5 Class Diagram (Selaras 1:1 dengan §10.1, Tanpa Modul Dosen/Surat)

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string role
        +string phone
        +bool is_active
        +datetime otp_verified_at
        +string organization_name
        +string password
    }
    class StudentProfile {
        +int id
        +int user_id
        +string nim
        +string prodi
        +string fakultas
        +int angkatan
        +string bio
        +json skills
        +json portfolio_links
    }
    class VendorProfile {
        +int id
        +int user_id
        +string organization_name
        +string organization_type
        +string description
        +string website_url
        +string contact_email
        +string contact_phone
        +string logo_path
        +bool is_profile_complete
    }
    class OtpVerification {
        +int id
        +int user_id
        +string otp_hash
        +datetime expires_at
        +datetime last_sent_at
        +int attempts
        +datetime verified_at
    }
    class Competition {
        +int id
        +int user_id
        +string title
        +string category
        +string description
        +string registration_url
        +string poster_path
        +int min_team_size
        +int max_team_size
        +bool requires_advisor
        +datetime start_at
        +datetime deadline_at
        +string status
        +string removed_reason
        +datetime removed_at
    }
    class Team {
        +int id
        +string name
        +string team_code
        +int leader_id
        +string member_status
        +string description
        +json needed_skills
    }
    class TeamMember {
        +int id
        +int team_id
        +int user_id
        +string role
        +datetime joined_at
    }
    class CompetitionRegistration {
        +int id
        +int competition_id
        +int team_id
        +string status
        +json member_snapshot
        +datetime created_at
    }
    class CompetitionBookmark {
        +int id
        +int user_id
        +int competition_id
        +datetime created_at
    }

    User "1" --> "0..1" StudentProfile : has
    User "1" --> "0..1" VendorProfile : has
    User "1" --> "0..*" OtpVerification : verifies
    User "1" --> "0..*" Competition : posts as vendor
    User "1" --> "0..*" Team : leads
    Team "1" --> "1..*" TeamMember : contains
    User "1" --> "0..*" TeamMember : joins
    Team "1" --> "0..*" CompetitionRegistration : registers
    Competition "1" --> "0..*" CompetitionRegistration : receives
    User "1" --> "0..*" CompetitionBookmark : saves
    Competition "1" --> "0..*" CompetitionBookmark : bookmarked in
```

---

## 13. Register Keputusan, Pertanyaan Terbuka & Roadmap Fase 2

### 13.1 Register Keputusan V3.0

| ID | Keputusan | Alasan |
|---|---|---|
| **DEC-01** | OTP Vendor dikirim via **Email (Laravel Mail/SMTP)**; nomor HP tetap wajib & unik. | Gratis, cepat, dan andal di MVP tanpa pengadaan SMS gateway. |
| **DEC-02** | Seluruh fitur **SIMKATMAWA** dihapus. | Di luar fokus utama platform wadah lomba & tim. |
| **DEC-03** | CaLo menjadi **wadah kurasi**; pendaftaran resmi & pembayaran tetap lewat `registration_url` Vendor (`https://`). | Mengurangi kompleksitas integrasi pembayaran eksternal. |
| **DEC-04** | Pendaftaran tim ke lomba dicatat langsung oleh Leader (`registered`) tanpa tahap persetujuan member 72 jam. | Memangkas kompleksitas alur; koordinasi antar-anggota berlangsung di luar sistem. |
| **DEC-05** | **Nol cron job**; lomba lewat deadline difilter langsung melalui query database. | Menjaga arsitektur deployment tetap ringan. |
| **DEC-06** | Kategori lomba (`5`) dan tipe organisasi Vendor (`5`) ditetapkan permanen dalam konstanta controller. | Konsisten antara validasi backend, filter katalog, & komponen frontend. |
| **DEC-07** | Data akademik Mahasiswa (`nim`, `prodi`, `fakultas`, `angkatan`) bersifat hanya-baca di portofolio Mahasiswa dan dikelola Admin. | Menjamin validitas identitas akademik saat registrasi lomba. |
| **DEC-08** | *(Diperbarui V3.0)* **Penonaktifan Role Dosen Pembimbing & Surat Tugas PDF ke Fase 2.** | Menyesuaikan kebutuhan operasional saat ini yang memfokuskan sistem pada **3 aktor aktif (`student`, `vendor`, `admin`)** tanpa ketergantungan DomPDF. |
| **DEC-09** | *(Diperbarui V3.0)* **Self-Register Mahasiswa diaktifkan** pada target integrasi backend berikutnya di samping pembuatan akun oleh Admin. | Mengakomodasi alur pendaftaran mandiri yang sudah tersedia di UI `AuthPortal.jsx`. |

### 13.2 Pertanyaan Terbuka (Sebelum Integrasi Backend Mahasiswa)

| ID | Pertanyaan | Pemilik Keputusan | Dibutuhkan Sebelum |
|---|---|---|---|
| **Q-01** | Apakah akun Mahasiswa hasil self-register langsung aktif otomatis, atau perlu verifikasi OTP Email / approval Admin terlebih dahulu? | Pemilik Produk / Tim Backend | Sebelum implementasi `StudentRegisterController` |
| **Q-02** | Penempatan akses UI Portal Mahasiswa setelah login `student`: tetap redirect ke `/student` (Portal Mahasiswa) atau landing `/` terlebih dahulu? | Pemilik Produk | Sebelum aktivasi middleware `auth, role:student` di `routes/web.php` |
| **Q-03** | Konfigurasi SMTP produksi (Gmail App Password / layanan transactional email) untuk pengiriman OTP Vendor. | Tim IT / DevOps | Sebelum Go-Live |

### 13.3 Roadmap Fase 2 (Ditunda dari Scope V3.0)

Fitur-fitur berikut tetap menjadi opsi ekspansi setelah alur 3-role V3.0 stabil di produksi:
1. Aktivasi Role **Dosen Pembimbing (`advisor`)**, manajemen kuota (`max_quota`), keahlian, dan jadwal konsultasi mingguan.
2. **Booking Bimbingan Dosen**, unggah draft proposal PDF privat, serta pengaktifan flag `competitions.requires_advisor`.
3. Penerbitan **Surat Tugas PDF Otomatis** (`barryvdh/laravel-dompdf` + templat resmi Kemahasiswaan + fitur pembatalan Admin).
4. **Group Chat Tim** real-time & **Mailbox** rekrutmen internal untuk menggantikan data mock di prototipe `Portal.jsx`.

---

## 14. Risiko, Definition of Done & Traceability

### 14.1 Risiko Utama & Mitigasi

| ID | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| **RSK-01** | Route preview `/student/*` masih terbuka tanpa `auth` saat prototipe. | Pengguna non-login bisa membuka tampilan UI mock Mahasiswa. | Lindungi `/student/*` dengan `middleware(['auth', 'role:student'])` segera saat integrasi backend Mahasiswa dimulai (`routes/web.php`). |
| **RSK-02** | Email OTP Vendor masuk spam atau gagal terkirim di produksi. | Vendor terhambat memverifikasi akun. | Gunakan SMTP terverifikasi (SPF/DKIM) + pertahankan jeda resend 60 detik (`Q-03`). |
| **RSK-03** | Ketidaksinkronan elemen UI sisa (`advisor` di `AuthPortal.jsx`, menu `Dosen` & `Pesan` di Portal Mahasiswa) dengan backend V3.0. | Pengguna bingung melihat menu yang belum terhubung backend. | Sembunyikan atau beri penanda *Coming in Phase 2* pada UI non-aktif sebelum rilis produksi V3.0. |

### 14.2 Definition of Done (DoD)

* **Fase Saat Ini (Landing + Auth + Admin + Vendor Live + Portal Mahasiswa Prototipe):** seluruh PHPUnit Feature Test backend aktif lulus (`composer test`: 35 passed), bundle produksi bersih (`npm run build`), tampilan desktop & mobile (`375px+`) terverifikasi tanpa overflow, dan `PRD.md` sinkron di root repositori `calon-lomba`.
* **Rilis Penuh V3.0 (Pasca Integrasi Backend Mahasiswa):** `StudentRegisterController`, controller Katalog/Bookmark/Tim/Registrasi Mahasiswa, migrasi `team_members` & `competition_bookmarks`, proteksi middleware `role:student` pada `/student/*`, serta PHPUnit test `CF-05` seluruhnya hijau sebelum UAT.

### 14.3 Traceability

| Goal | Requirement Utama | Use Case | AC Kunci |
|---|---|---|---|
| **G1** Katalog, Bookmark, Tim & Portofolio Mahasiswa | `FR-LND-01..03`, `FR-AUTH-03`, `FR-CMP-03..04`, `FR-PRF-01`, `FR-TEAM-01..02`, `FR-REG-01..02` | `UC-01`, `UC-08`, `UC-09`, `UC-10` | `AC-UC01-04`, `AC-UC08-01..02`, `AC-UC09-01`, `AC-UC10-01..02` |
| **G2** Wadah Lomba Terverifikasi OTP & Moderasi | `FR-VND-01..03`, `FR-CMP-01..02` | `UC-03`, `UC-05`, `UC-06`, `UC-07` | `AC-UC05-01..02`, `AC-UC06-01..02`, `AC-UC07-01..02`, `AC-UC03-01..02` |
| **G3** Pengelolaan Akun & Pemantauan Terpusat | `FR-AUTH-01..02`, `FR-USR-01..02`, `FR-REG-02` | `UC-01`, `UC-02`, `UC-04` | `AC-UC01-01..03`, `AC-UC02-01..03`, `AC-UC04-01` |
