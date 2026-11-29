# Product Requirements & Design Document (PRD) — Calo (Lean MVP)

| Field | Nilai |
|---|---|
| **Proyek** | `calon-lomba` — Calo (Platform Wadah Lomba & Kolaborasi Tim Mahasiswa) |
| **Versi** | **V3.4 (Sinkronisasi Implementasi `main` `4763825` & Portal Mahasiswa Live)** |
| **Tanggal** | 2026-11-29 |
| **Basis revisi** | Pembaruan dari `V3.3` (2026-11-29) dengan sinkronisasi kondisi kode terbaru di `main` (`4763825`): **50 PHPUnit tests / 457 assertions** lulus, Self-Register Mahasiswa (`FR-AUTH-03`), Portal Mahasiswa tersambung ke database (`PortalController`: Katalog Lomba, Bookmark, Direktori Informasi Dosen, Profil & Portofolio, sinkronisasi Vendor/Admin di `/student`, Logout), serta Admin CRUD Informasi Dosen (`informasi_dosen`). |
| **Stack** | Laravel 13 (`^13.17`) + Inertia.js (`^3.8` / `@inertiajs/react ^3.11.0`) + React 19 (`^19.3.1`) + Tailwind CSS v4 (`^4.0.0`) + Vite 8 + MySQL/PostgreSQL |
| **Status** | Active Baseline — **Live Full-Stack & Tested (50 tests / 457 assertions):** Landing Page + Tim Kami 360°, Autentikasi (`AUTH` + `FR-AUTH-03` Self-Register Mahasiswa), Panel Vendor (`VND`, `CMP`, `CompetitionCatalogSeeder`), Panel Admin (`USR`, `CMP`, `REG`, `LEC` CRUD Informasi Dosen), dan Portal Mahasiswa yang tersambung ke database (`PortalController`: Katalog Lomba, Bookmark, Direktori Informasi Dosen, Profil & Portofolio, sinkronisasi Vendor/Admin, Logout). **Frontend Prototype / Target Implementasi Berikutnya:** Tim, Inbox Invite 1 Arah & Group Chat Tim (`/student/tim`, `/student/pesan`), serta Pendaftaran Lomba Tim oleh Leader (`Join Competition` / `competition_registrations`). |

## 0. Riwayat Revisi & Cara Membaca Dokumen

| Versi | Tanggal | Ringkasan Perubahan | Status |
|---|---|---|---|
| V0 | 2026-11-25 | Draf desain awal: konteks, role, alur inti, data model dasar, dan diagram awal. | Digantikan V1 |
| V1.0 | 2026-11-26 | Ekspansi penuh menanggapi 78 temuan QC (28 UC, 18 tabel, 7 cron job, SIMKATMAWA, SSRF, audit log). | Digantikan V2.0 |
| V2.0 | 2026-11-26 | Kurasi Lean MVP: 13 UC, 12 tabel inti, 0 cron job, OTP Email, hapus SIMKATMAWA & audit log. | Digantikan V3.0 |
| V3.0 | 2026-11-28 | Sinkronisasi implementasi aktual repo & penghapusan seluruh fitur aksi/role dosen (kecuali informasi dosen pasif). | Digantikan V3.1 |
| V3.1 | 2026-11-28 | Finalisasi 3 Fitur Klarifikasi Owner: (1) Admin CRUD Informasi Dosen pasif + tampilan *read-only* di sidebar Mahasiswa; (2) Alur Join Team 1 arah (Pelamar kirim permintaan + pesan singkat → Inbox Invite Ketua Tim → Approve/Reject); (3) Group Chat Tim otomatis dibuat saat *Create Team*. | Digantikan V3.2 |
| V3.2 | 2026-11-28 | Penambahan *Problem Evidence* (3 responden riset pengguna), sinkronisasi *Existing* vs *Next Implementation*, dan *Development Milestone* per hari dari git. | Digantikan V3.3 |
| V3.3 | 2026-11-29 | Sinkronisasi aktual `dev-dicky`: Admin CRUD Informasi Dosen Live (40 tests / 218 assertions), `AuthPortal.jsx` bersih dari `advisor`, penambahan `FR-AUTH-03` & `FR-CMP-04`, serta kelengkapan teknis (parameter, validasi, NFR, UML, risiko, DoD, traceability). | Digantikan V3.4 |
| **V3.4** | **2026-11-29** | **Sinkronisasi Aktual `main` (`4763825`):** (1) **Self-Register Mahasiswa (`FR-AUTH-03`)** & **Portal Mahasiswa (`PortalController`)** (Katalog Lomba, Bookmark `competition_bookmarks`, Direktori Informasi Dosen, Profil & Portofolio, sinkronisasi Vendor/Admin di `/student`, Logout) kini **Live Full-Stack & Tested**; (2) Admin CRUD Informasi Dosen diperbarui dengan `jabatan_akademik` teks bebas & repeater `publikasi_terpilih`; (3) Total pengujian PHPUnit meningkat menjadi **50 tests / 457 assertions** lulus; (4) Tim, Inbox Invite 1 Arah, Group Chat Tim, dan Registrasi Lomba Leader ditandai sebagai *Frontend Prototype / Target Implementasi Berikutnya*. | **Active Baseline** |

### 0.1 Skema ID

`FR-<MODUL>-nn` kebutuhan fungsional · `BR-<AREA>-nn` aturan bisnis · `NFR-<KAT>-nn` non-fungsional · `UC-nn` use case · `KPI-nn` metrik · `DEC-nn` keputusan · `RSK-nn` risiko · `Q-nn` pertanyaan terbuka.

Modul: `LND` landing page · `AUTH` autentikasi · `USR` kelola akun · `LEC` informasi dosen · `VND` vendor · `CMP` lomba · `PRF` profil · `TEAM` tim & inbox invite · `CHAT` group chat tim · `REG` registrasi lomba.

### 0.2 Ringkasan Perubahan V3.3 → V3.4

1. **Sinkronisasi Fitur Live Full-Stack & Tested (`main` `4763825`, 50 PHPUnit tests / 457 assertions):**
   - **Landing Page + Tim Kami 360°:** `Landing.jsx`, `Team360Section.jsx`, `Navbar`, `Footer`, `PartnerSection`, `CompetitionCatalogSection` dengan Inertia `<Link>`.
   - **Autentikasi (`AUTH`) & Self-Register Mahasiswa (`FR-AUTH-03`):** Login/Logout + flash toast notifikasi logout (`AuthController`, `AuthPortal.jsx` tanpa opsi `advisor` & tanpa wiggle/scrollbar), redirect `student` langsung ke `/student`, serta `POST /register` via `StudentRegisterController` (validasi unik email & NIM, simpan atomik ke `users` + `student_profiles`, auto-login ke `/student`).
   - **Panel Vendor (`VND`, `CMP`):** Self-register + OTP Email 6 digit, Profil Vendor, Kelola Post Lomba, serta `CompetitionCatalogSeeder` (7 lomba katalog demo).
   - **Panel Admin (`USR`, `CMP`, `REG`, `LEC`):** Kelola Akun (`student|vendor|admin`), Moderasi Post Lomba, Monitor Registrasi Tim (*read-only*), dan **Admin CRUD Informasi Dosen** (`informasi_dosen`, `InformasiDosenController`, `Admin/Dosen/Index.jsx`, field Bahasa Indonesia + repeater `publikasi_terpilih` + input `jabatan_akademik` teks bebas).
   - **Portal Mahasiswa Tersambung ke Database (`PortalController`):**
     - **Katalog Lomba & Detail Lomba** (`/student`, `/student/lomba/{id}` — membaca `competitions` `published` & belum deadline; adaptif untuk Vendor *read-only* tanpa tombol Simpan/Daftarkan Tim/Join Lobby).
     - **Bookmark Lomba** (`/student/bookmark`, `POST /student/bookmark/{competition}` → tabel `competition_bookmarks`).
     - **Direktori Informasi Dosen** (`/student/dosen` → membaca tabel `informasi_dosen` + modal detail `publikasi_terpilih`).
     - **Profil & Portofolio Mahasiswa** (`/student/profil`, `PATCH /student/profil` → membaca/menyimpan `bio`, `skills`, `portfolio_links` ke `student_profiles` dengan proteksi `DEC-07` data akademik *read-only*).
     - **Sinkronisasi Login Vendor/Admin di `/student`:** tombol kembali ke Dashboard Vendor/Admin, sidebar Vendor hanya Katalog Lomba + Profil, dan halaman Profil menampilkan data Profil Vendor asli dari database.
     - **Tombol Keluar/Logout Portal Mahasiswa** terhubung ke `POST /logout` + flash toast.
2. **Status Fitur yang Masih Frontend Prototype / Target Implementasi Berikutnya:**
   - **Tim, Inbox Invite 1 Arah & Group Chat Tim** (`/student/tim`, `/student/pesan` — masih state lokal `useStudentPortal.js`, menunggu tabel `teams` penuh, `team_members`, `team_join_requests`, dan `team_chat_messages`).
   - **Pendaftaran Lomba Tim oleh Leader (`Join Competition` / `competition_registrations`)** (tabel & monitor Admin sudah Live, aksi daftar tim dari sisi Leader Mahasiswa masih prototipe frontend).

### 0.3 Tabel Status Implementasi

| Modul / Fitur | Status Aktual (`main` `4763825`) | Komponen / Tabel Utama |
|---|---|---|
| **Landing Page + Tim Kami 360°** | **Live Full-Stack** | `Landing.jsx`, `Team360Section.jsx`, `CompetitionCatalogSection` |
| **Autentikasi (`AUTH`) & Self-Register Mahasiswa (`FR-AUTH-03`)** | **Live Full-Stack & Tested** | `AuthController`, `StudentRegisterController`, `AuthPortal.jsx` |
| **Panel Vendor (`VND`, `CMP`) & Seeder Katalog** | **Live Full-Stack & Tested** | `VendorRegisterController`, `VendorOtpController`, `VendorProfileController`, `VendorCompetitionController`, `CompetitionCatalogSeeder` |
| **Panel Admin (`USR`, `CMP`, `REG`, `LEC`)** | **Live Full-Stack & Tested** | `UserController`, `Admin/CompetitionController`, `RegistrationMonitorController`, `InformasiDosenController`, `informasi_dosen` |
| **Portal Mahasiswa: Katalog, Bookmark, Dosen, Profil & Logout** | **Live Full-Stack & Tested** | `PortalController`, `competition_bookmarks`, `informasi_dosen`, `student_profiles` |
| **Portal Mahasiswa: Tim, Inbox Invite 1 Arah & Group Chat Tim** | **Frontend Prototype / Target Berikutnya** | `useStudentPortal.js` (menunggu `team_members`, `team_join_requests`, `team_chats`, `team_chat_messages`) |
| **Portal Mahasiswa: Daftar Lomba Tim (`Join Competition`)** | **Frontend Prototype / Target Berikutnya** | Monitor Admin sudah Live; aksi daftar tim Leader masih prototipe frontend (`competition_registrations`) |

---

## 1. Latar Belakang & Tujuan

Mahasiswa kerap kesulitan menemukan anggota tim lintas jurusan dengan *skill* yang cocok dan referensi dosen pembimbing yang relevan, sementara penyelenggara lomba (vendor) memerlukan wadah terpusat agar informasi lomba tidak tenggelam di grup percakapan.

**Calo** hadir sebagai wadah terpusat yang menghubungkan katalog lomba dari Vendor terverifikasi OTP Email, direktori Informasi Dosen yang dikelola Admin, pembentukan tim lintas jurusan melalui *Inbox Invite* 1 arah, *Group Chat* tim internal, hingga pencatatan registrasi lomba oleh Leader tim.

### 1.1 Problem Evidence (Hasil Wawancara Riset Pengguna)

Validasi masalah dilakukan melalui wawancara terhadap 3 responden mahasiswa dari fakultas berbeda untuk memotret kebutuhan lintas disiplin:

1. **Naufal — Fakultas Ilmu Komputer (Fasilkom)**
   - **Karakteristik Lomba:** Dominan lomba berbasis tim, khususnya Hackathon (3x skala mahasiswa, 2x skala umum) dan 1x PKM (kolaborasi lintas jurusan dengan Fakultas Pertanian/Agro untuk proyek IoT).
   - **Pain Point Utama:** Kesulitan mencari rekan tim saat ingin ikut lomba secara mendadak/sendirian, serta pengalaman gagal eksekusi pada proyek PKM karena anggota tim menghilang (*ghosting*) setelah tahap ideasi.
   - **Kebutuhan Utama:** Rekan tim dengan kompetensi tinggi (*skill tier-S*) yang tervalidasi; mengusulkan *title/badge skill*, sistem ranking, dan gamifikasi pada profil pengguna.
2. **Geraldine — Fakultas Arsitektur dan Desain (FAD / DKV)**
   - **Karakteristik Lomba:** Dominan lomba individu sesuai karakteristik jurusan (desain produk/kemasan, melukis, olimpiade bahasa Inggris).
   - **Pain Point Utama:** Hambatan psikologis (**rasa sungkan**) saat harus meminta portofolio secara langsung kepada calon rekan tim, terutama dari fakultas yang jauh; kendala biaya awal pada lomba desain dan administrasi pada lomba olimpiade.
   - **Kebutuhan Utama:** Fitur **intip profil dan portofolio secara terbuka** sebelum mengajak seseorang bergabung ke tim; tidak terlalu bergantung pada pencarian Dosen Pembimbing karena mayoritas lomba DKV bersifat individu.
3. **Samuel — Fakultas Teknik (FT)**
   - **Karakteristik Lomba:** Dominan lomba karya tulis ilmiah (KTI) dan esai berbasis proyek/penelitian yang selinear dengan jurusan, serta pernah mengikuti PKM.
   - **Pain Point Utama:** (1) Sulit mencari anggota tim dengan *skill* pelengkap (mis. desainer) dan memastikan kecocokan (*chemistry*) serta komunikasi; (2) Sulit mencari **Dosen Pembimbing lintas jurusan/fakultas**; (3) Progres PKM terhambat masalah administrasi proposal dan **anggota kunci yang pasif/kurang kooperatif**; (4) *Guidebook* administrasi lomba terlalu panjang sehingga rawan salah format.
   - **Kebutuhan Utama:** Informasi latar belakang akademik, proyek, dan relevansi *skill* calon anggota; ringkasan panduan lomba; platform terpusat dengan sistem *Create/Join Team* (tanpa konfirmasi formal ganda jika tim yang sama sudah sepakat di WhatsApp).

#### Matriks Perbandingan Temuan

| Aspek / Pertanyaan | Naufal (Fasilkom) | Geraldine (FAD) | Samuel (FT) |
|---|---|---|---|
| **Jenis & Skala Lomba** | Hackathon (3x mahasiswa, 2x umum), PKM (1x *cross-major* dengan Agro). | Desain produk, melukis, olimpiade Inggris (mayoritas individu). | Karya tulis/esai berbasis riset/proyek, PKM. |
| **Kesulitan Utama** | Mencari rekan tim yang siap diajak & *skill* sesuai klaim. | Biaya awal (desain) & administrasi (olimpiade); jarang butuh dosbing. | Mencari tim dengan *skill* pelengkap (mis. desain) & dosbing lintas jurusan. |
| **Kolaborasi Cross-Major & Profil** | Butuh jaminan kompetensi (*badge/title* skill & *ranking*). | Tertarik jika butuh keahlian fakultas lain; butuh akses lihat portofolio agar tidak sungkan. | Ragu soal *chemistry* & komunikasi awal; butuh info akademik, proyek, & *skill*. |
| **Dinamika Tim (Ghosting & Persetujuan)** | **Terjadi *ghosting*:** PKM mandek setelah ideasi karena anggota menghilang. | *(Tidak relevan karena dominan lomba individu)*. | **Anggota pasif:** PKM terhambat anggota kurang kooperatif. Persetujuan daftar cukup ringkas tanpa verifikasi ganda jika sudah sepakat di WA. |
| **Kendala Administrasi** | *(Tidak tercatat)*. | Lebih terasa di lomba olimpiade dibanding desain. | *Guidebook* terlalu panjang; butuh ringkasan format, syarat, berkas, & *deadline*. |
| **Minat terhadap Solusi** | Tertarik jika ada gamifikasi/rank & *badge skill*. | Tertarik pada eksplorasi profil & portofolio. | Sangat tertarik info lomba terpusat & *Create/Join Team* berbasis *approval* ketua. |

#### Key Insights Validasi Produk & Pemetaan ke Solusi CaLo

| # | Key Insight | Pemetaan ke Solusi CaLo (V3.4) |
|---|---|---|
| 1 | **Transparansi Profil & Validasi Skill adalah Kebutuhan Universal** — Responden butuh melihat rekam jejak sebelum merekrut untuk menghindari rasa sungkan dan memastikan kecocokan. | **Portofolio Mahasiswa (`PRF`)** menampilkan *bio*, *skill tags*, dan *portfolio_links* secara terbuka (sudah **Live** di `/student/profil`). *(Catatan: usulan gamifikasi/ranking & badge skill dicatat sebagai peluang pengembangan lanjutan di luar scope MVP).* |
| 2 | **Komitmen Tim (*Anti-Ghosting*) Sama Pentingnya dengan Skill** — Kasus *ghosting* dan anggota pasif menuntut ekspektasi peran yang jelas sejak awal. | **Inbox Invite 1 Arah (`TEAM`)** mewajibkan pelamar mengirim pesan singkat ke Ketua Tim untuk diseleksi (*Approve/Reject*), serta **Group Chat Tim (`CHAT`)** untuk koordinasi awal *(Frontend Prototype / Target Implementasi Berikutnya)*. |
| 3 | **Kesenjangan Akses Dosen Pembimbing Lintas Fakultas** — Masalah terbesar bukan mencari dosbing internal, melainkan menemukan dan menghubungi dosbing dari fakultas lain. | **Direktori Informasi Dosen (`LEC`)** yang dikelola Admin (`informasi_dosen`) dan tampil *read-only* di sidebar Mahasiswa (`/student/dosen`), keduanya sudah **Live + Tested**. |
| 4 | **Peluang Fitur Baru: Ringkasan Administrasi (*Guidebook Summarizer*)** — *Guidebook* yang panjang membuat peserta rawan gugur administratif. | **Peluang pengembangan lanjutan (di luar scope MVP saat ini):** ringkasan *guidebook* terstruktur (*checklist* syarat, sistematika, format, *deadline*) pada detail lomba. |
| 5 | **Alur UX Persetujuan Tim Harus Ringkas** — Mekanisme *team consent* tidak perlu verifikasi ganda yang berbelit karena koordinasi informal tetap berjalan di WhatsApp. | **Registrasi Lomba (`REG`)** dilakukan langsung oleh **Ketua Tim (`leader`)** tanpa alur *member approval* ganda *(Target Implementasi Berikutnya)*. |

---

## 2. Goals, Metrik Keberhasilan, Non-Goals & Anti-Goals

### 2.1 Goals

| ID | Goal |
|---|---|
| G1 | Mempermudah mahasiswa membentuk tim lintas jurusan secara cepat dan terkurasi melalui *Create Team*, permintaan gabung 1 arah (*Inbox Invite*), dan *Group Chat* tim, serta menemukan lomba lewat katalog dan *Bookmark*. |
| G2 | Menyediakan wadah katalog lomba dari Vendor yang terverifikasi OTP Email, memiliki data PIC jelas, dan dapat dimoderasi Admin. |
| G3 | Menyediakan direktori **Informasi Dosen** yang dikelola Admin dan mudah diakses mahasiswa melalui sidebar sebagai referensi pembimbing. |

### 2.2 Metrik Keberhasilan (Usulan)

| ID | Goal | Metrik | Sumber data | Target usulan |
|---|---|---|---|---|
| KPI-01 | G1 | Median waktu dari tim dibuat hingga registrasi lomba pertama | `teams.created_at` → `competition_registrations.created_at` | ≤ 7 hari |
| KPI-02 | G2 | Jumlah Vendor terverifikasi dengan minimal 1 post `published` per bulan | `competitions` | `[NEEDS CONFIRMATION]` |
| KPI-03 | G1 | Persentase permintaan gabung tim yang diproses Leader (Approve/Reject) | `team_join_requests` | ≥ 90% |

### 2.3 Non-Goals (Di Luar Scope)

* **Seluruh fitur aksi dari role Dosen:** akun login dosen, dashboard dosen, manajemen kuota & jadwal konsultasi dosen, booking bimbingan, review/approval proposal oleh dosen, dan penerbitan Surat Tugas PDF otomatis.
* **Chat 1-on-1** antara pelamar dan ketua tim, serta **invite 2 arah** dari ketua tim ke mahasiswa.
* **Lampiran file, media, atau real-time WebSocket kompleks** pada Group Chat tim (MVP cukup pesan teks sederhana).
* Pelaporan **SIMKATMAWA** Kemdiktisaintek, *Member Approval* 72 jam, undangan tim 7 hari, cron job otomatis, audit log, dan SMS Gateway berbayar.
* Pendaftaran resmi di situs Vendor, *payment gateway*, serta unggah lomba oleh mahasiswa.

### 2.4 Anti-Goals

* **Katalog penuh spam:** Vendor wajib melalui verifikasi OTP Email, melengkapi profil organisasi + nomor HP PIC, dan tetap berada di bawah moderasi Admin. Akun Mahasiswa dapat dibuat Admin maupun melalui *self-register* (`POST /register`) dengan validasi unik NIM & email.

---

## 3. Pendekatan Arsitektur

| Aspek | Laravel 13 + Inertia.js (React 19) Monolith *(Dipilih & Terimplementasi)* |
|---|---|
| Mekanisme | Satu repositori monolith menggunakan `@inertiajs/react` (`^3.11.0`), `inertiajs/inertia-laravel` (`^3.8`), Role Middleware (`role:admin`, `role:vendor`, `role:student`), dan Tailwind CSS v4 (`@tailwindcss/vite`). |
| Kelebihan | Pengembangan cepat dalam satu repositori; tanpa overhead CORS/token; pengujian Feature Test PHPUnit terpadu. |

---

## 4. Batasan & Asumsi Teknis

* **Runtime:** PHP `^8.3`, Laravel `^13.17`, Inertia.js, React `^19.3.1`, Tailwind CSS `^4.0.0`, Vite `^8.0.0`.
* **Database:** MySQL 8+ / PostgreSQL 15+ (atau SQLite untuk *local dev*).
* **Zona waktu:** simpan UTC, tampilkan dan evaluasi tanggal (termasuk deadline) dalam `Asia/Jakarta` (WIB).
* **OTP Vendor:** dikirim melalui **Laravel Mail** (SMTP).
* **Status Implementasi Saat Ini (per `4763825`, 2026-11-29 di `main`):**
  * **Live Full-Stack & Tested (50 tests / 457 assertions):** Landing page (`/`) + Tim Kami 360°, Authentication (`/login`, `/register` Mahasiswa, `/logout`, `/verify-otp`, `AuthPortal.jsx` bersih dari `advisor`), Vendor module (`/vendor/*` + `CompetitionCatalogSeeder`), Admin user management, Competition management, Registration monitoring, Admin CRUD Informasi Dosen (`/admin/informasi-dosen`), serta Portal Mahasiswa yang tersambung ke database (`PortalController`: `/student`, `/student/lomba/{id}`, `/student/bookmark`, `/student/dosen`, `/student/profil`).
  * **Frontend Prototype / Target Implementasi Berikutnya:** Team formation & Inbox Invite 1 arah (`/student/tim`), Team Group Chat (`/student/pesan`), dan Competition registration oleh Leader (`Join Competition` / `competition_registrations`).

---

## 5. Aktor & Hak Akses

### 5.1 Peran (3 Aktor)

1. **Mahasiswa (`student`)** — akun dibuat Admin atau melalui *self-register* (`POST /register`, auto-login ke `/student`). Mengelola portofolio & *skill tags* (`/student/profil`), mem-bookmark lomba (`/student/bookmark`), melihat direktori **Informasi Dosen** di sidebar (*read-only*, `/student/dosen`), serta *(target berikutnya)* membuat tim, mengirim permintaan gabung tim (1 arah), dan berperan sebagai `leader` (mengelola *Inbox Invite* & mendaftarkan lomba) atau `member` di dalam tim dan *Group Chat*.
2. **Vendor (`vendor`)** — melakukan *self-register*, verifikasi OTP Email, melengkapi profil organisasi & nomor HP PIC, serta mengelola post lomba miliknya. Dapat melihat `/student` & `/student/lomba/{id}` secara *read-only* dengan tombol kembali ke Dashboard Vendor.
3. **Admin Kemahasiswaan (`admin`)** — mengelola akun pengguna (`student`, `vendor`, `admin`), mengelola **Informasi Dosen** (CRUD), memoderasi post lomba, serta memantau daftar registrasi tim (*read-only*).

> **Catatan Aturan Dosen:** Role `advisor` / Dosen tidak ada sebagai aktor pengguna. Data dosen hanya berupa entitas **Informasi Dosen** pasif (`informasi_dosen`) yang dikelola Admin dan dibaca oleh Mahasiswa.

### 5.2 Matriks Otorisasi per Aksi & Objek

Legenda: ✔ boleh · ✖ ditolak (HTTP 403) · **own** hanya milik sendiri · **L** Leader tim terkait · **M** anggota tim terkait (`leader` + `member`).

| Aksi / Objek | Student | Vendor | Admin |
|---|---|---|---|
| Kelola akun pengguna, reset password, toggle aktif | ✖ | ✖ | ✔ |
| Kelola (CRUD) **Informasi Dosen** | ✖ | ✖ | ✔ |
| Lihat direktori **Informasi Dosen** (sidebar Mahasiswa) | ✔ *(read-only)* | ✖ | ✔ |
| Lihat katalog lomba aktif (`published` & belum deadline) | ✔ | ✔ *(read-only di `/student`)* + own semua status | ✔ semua status |
| Bookmark / unbookmark lomba (`competition_bookmarks`) | ✔ (own) | ✖ | ✖ |
| Buat / edit / arsipkan / buka ulang post lomba | ✖ | own | ✔ (edit, ubah status, hapus lunak, pulihkan) |
| Kelola portofolio mahasiswa (`bio`, `skills`, `portfolio_links`) | own | ✖ | ✔ |
| Create Team (auto-create Group Chat) | ✔ | ✖ | ✖ |
| Kirim permintaan gabung tim + pesan singkat (1 arah) | ✔ | ✖ | ✖ |
| Kelola **Inbox Invite** (Approve / Reject permintaan gabung) | **L** | ✖ | ✖ |
| Buka/tutup tim (`open`/`closed`), Kick Member, Leave Team | **L** (open/closed/kick) · **M** (leave) | ✖ | ✖ |
| Kirim & baca pesan teks di **Group Chat Tim** | **M** | ✖ | ✖ |
| Daftar Lomba (`Join Competition`), Batalkan registrasi | **L** | ✖ | ✖ |
| Pantau seluruh daftar registrasi tim (*read-only*) | ✖ | ✖ | ✔ |

---

## 6. Glosarium, Status & Parameter Sistem

### 6.1 Glosarium

| Istilah | Arti baku |
|---|---|
| **Informasi Dosen (`informasi_dosen`)** | Data profil dosen pasif yang dikelola Admin (20 atribut termasuk `nip`, `nama`, `jabatan_akademik` teks bebas, `program_studi`, `fakultas`, `lokasi_ruangan`, `pendidikan_terakhir`, `foto_path`, `email`, `tautan_scholar`, `tautan_sinta`, `tautan_linkedin`, `jumlah_publikasi`, `jumlah_scopus`, `peringkat_sinta`, `h_index`, `fokus_riset`, `kategori_lomba`, `keahlian`, `publikasi_terpilih` repeater) dan ditampilkan *read-only* di sidebar Mahasiswa. |
| **Tim (`teams`)** | Kelompok persisten mahasiswa dengan kode unik (`team_code`) yang dapat mengikuti banyak lomba. |
| **Inbox Invite (`team_join_requests`)** | Kotak masuk permintaan gabung tim 1 arah milik **Ketua Tim (`leader`)** yang berisi daftar pelamar beserta pesan singkatnya untuk di-Approve atau di-Reject. |
| **Group Chat Tim (`team_chats` & `team_chat_messages`)** | Ruang obrolan teks sederhana milik satu tim yang otomatis dibuat saat *Create Team* dan hanya dapat diakses oleh anggota tim aktif. |
| **Bookmark Lomba (`competition_bookmarks`)** | Penanda lomba favorit milik Mahasiswa agar mudah diakses ulang di Portal Mahasiswa. |
| **Registrasi (`competition_registrations`)** | Pencatatan satu tim pada satu lomba di Calo beserta `member_snapshot` JSON. |

### 6.2 Tabel Status & Transisi

| Entitas | Status | Transisi yang diizinkan (aktor) |
|---|---|---|
| **Permintaan Gabung (`team_join_requests`)** | `pending` | → `approved` (Leader; otomatis tambah ke `team_members` & Group Chat) · → `rejected` (Leader) |
| | `approved`, `rejected` | Terminal. |
| **Registrasi (`competition_registrations`)** | `registered` | → `cancelled` (Leader) |
| | `cancelled` | Terminal. Tim boleh membuat registrasi baru bila lomba masih aktif. |
| **Post Lomba (`competitions`)** | `published` | → `archived` (Vendor/Admin) · → `removed` (Admin, *soft delete*) |
| | `archived` | → `published` (Vendor/Admin bila deadline masih di masa depan) · → `removed` (Admin) |
| | `removed` | → `archived` (Admin, pulihkan) |
| **Tim (`teams.member_status`)** | `open` ↔ `closed` | Leader |

### 6.3 Parameter & Batas Sistem Aktual

| Parameter | Nilai Aktual | Sumber di Codebase |
|---|---|---|
| Role akun yang didukung | `student` (`mahasiswa`), `vendor`, `admin` *(role `advisor`/`dosen` ditolak)* | `StoreUserRequest.php`, `UserController.php` |
| Kategori lomba baku (5) | `Teknologi & IT`, `UI/UX & Desain`, `Bisnis & Kewirausahaan`, `Karya Tulis & Riset`, `Lainnya` | `VendorCompetitionController::KATEGORI_LIST` |
| Tipe organisasi Vendor (5) | `komunitas`, `himpunan`, `perusahaan`, `instansi`, `lainnya` | `VendorProfileController.php` |
| Rate limit login | Maksimal **5** percobaan gagal / **15 menit** per `email + IP` (`HTTP 429`) | `AuthController.php` |
| OTP Email Vendor | **6 digit** acak (`Hash::make`), masa berlaku **10 menit**, jeda resend **60 detik** (`HTTP 429`) | `VendorRegisterController.php`, `VendorOtpController.php` |
| Batas anggota tim | `min_team_size >= 1`, `max_team_size >= min`, `max_team_size <= 10` | `VendorCompetitionController.php` |
| Batas unggahan berkas | Poster lomba: `JPG/JPEG/PNG/WebP` **≤ 2 MB** · Logo vendor: `JPG/JPEG/PNG/WebP` **≤ 1 MB** *(SVG ditolak)* · Foto dosen: `image` **≤ 2 MB** | `VendorCompetitionController.php`, `VendorProfileController.php`, `InformasiDosenController.php` |
| Paginasi daftar | Vendor Lomba: **12**/halaman · Admin Users / Competitions / Registrations / Informasi Dosen: `5, 10, 20, 25, 50` (default **20**) | Controller Index masing-masing |

---

## 7. Aturan Bisnis (Business Rules)

### 7.1 Autentikasi, Akun & Informasi Dosen

| ID | Aturan |
|---|---|
| BR-AUTH-01 | Tiga role aktif: `student`, `vendor`, `admin` (role `advisor`/`dosen` ditolak). Akun Mahasiswa dapat dibuat oleh Admin maupun melalui *self-register* (`POST /register` via `StudentRegisterController`). |
| BR-AUTH-02 | `email` wajib unik untuk seluruh pengguna; `phone` dinormalisasi ke format E.164 Indonesia (`08...` → `+62...`), bersifat unik jika diisi, dan **wajib** untuk akun Vendor. |
| BR-AUTH-03 | Akun dengan `is_active = false` tidak dapat login. |
| BR-AUTH-04 | Login dibatasi maksimal 5 kegagalan per (`email` + `IP`) dengan jeda 15 menit (`HTTP 429`). Admin tidak dapat menonaktifkan dirinya sendiri maupun Admin aktif terakhir. |
| BR-LEC-01 | **Informasi Dosen (`informasi_dosen`)** hanya dapat dibuat, diubah, dan dihapus oleh Admin. |
| BR-LEC-02 | Informasi Dosen bersifat **pasif (*read-only*)** di sisi Mahasiswa (ditampilkan pada menu sidebar `/student/dosen`) dan tidak memiliki akun login atau alur approval/booking. |

### 7.2 Vendor, OTP Email & Post Lomba

| ID | Aturan |
|---|---|
| BR-OTP-01..03 | Vendor mendaftar dengan OTP 6 digit via Laravel Mail (berlaku 10 menit, resend cooldown 60 detik). Belum verifikasi OTP hanya bisa akses halaman OTP & logout. |
| BR-VND-01 | Vendor hanya dapat membuat post lomba jika OTP terverifikasi, `is_active = true`, dan `is_profile_complete = true`. |
| BR-CMP-01..04 | `registration_url` wajib `https://`. Katalog publik menampilkan lomba `published` dengan `deadline_at >= NOW()` (WIB). Admin dapat *soft delete* (`removed` + alasan min 10 karakter) dan memulihkan ke `archived`. |

### 7.3 Tim, Inbox Invite (1 Arah) & Group Chat

| ID | Aturan |
|---|---|
| BR-TEAM-01 | Pembuat tim otomatis ditetapkan sebagai `leader` dan sistem **otomatis membuat Group Chat** untuk tim tersebut dalam satu transaksi. |
| BR-TEAM-02 | **Alur Gabung Tim 1 Arah:** Mahasiswa hanya dapat mengirim permintaan gabung ke tim berstatus `open` yang belum penuh (`< 10` anggota) dan belum diikutinya, dengan menyertakan **pesan singkat**. |
| BR-TEAM-03 | Permintaan gabung masuk ke **Inbox Invite** milik **Ketua Tim (`leader`)**. Leader meninjau pesan singkat lalu memilih **Approve** (pelamar resmi menjadi `member` dan otomatis masuk ke Group Chat tim) atau **Reject**. |
| BR-TEAM-04 | Tidak ada fitur chat 1-on-1 antara pelamar dan ketua tim, dan tidak ada alur invite 2 arah dari ketua tim ke mahasiswa. |
| BR-TEAM-05 | Leader tidak dapat keluar (`Leave`) selama masih ada member lain. Leader dapat mengubah `open`/`closed` dan mengeluarkan (`Kick`) member. |
| BR-CHAT-01 | **Group Chat Tim** hanya dapat diakses oleh anggota tim aktif (`leader` & `member`). Untuk MVP, pesan hanya berupa **teks sederhana** (tanpa lampiran file atau WebSocket kompleks). |
| BR-REG-01..02 | Hanya **Leader** yang dapat mendaftarkan tim ke lomba (`Join Competition`). Registrasi langsung berstatus `registered` dengan `member_snapshot` JSON dan menampilkan tombol menuju `registration_url` Vendor. |

### 7.4 Aturan Validasi Data & Berkas Aktual

* **Informasi Dosen (`InformasiDosenController::validasiData`):**
  * Wajib: `nip` (`string`, `max:50`, unik di `informasi_dosen`), `nama` (`string`, `max:255`), `program_studi` (`string`, `max:150`), `fakultas` (`string`, `max:150`), `email` (`email`, `max:255`, unik di `informasi_dosen`).
  * Opsional: `jabatan_akademik` (`max:100`, input teks bebas), `lokasi_ruangan` (`max:255`), `pendidikan_terakhir` (`max:100`), `foto` (`image`, `max:2048` / ≤ 2 MB), `tautan_scholar`/`tautan_sinta`/`tautan_linkedin` (`url`, `max:255`), `jumlah_publikasi`/`jumlah_scopus`/`h_index` (`integer`, `min:0`), `peringkat_sinta` (`string`, `max:50`), `fokus_riset`/`keahlian` (`string`), `kategori_lomba` (`array` of `string` `max:50`), `publikasi_terpilih` (`array` repeater).
* **Post Lomba & Profil Vendor:**
  * Poster lomba: `jpg,jpeg,png,webp` ≤ 2 MB; Logo vendor: `jpg,jpeg,png,webp` ≤ 1 MB (SVG ditolak).
  * Jadwal lomba: 4 input WIB (`tanggal_mulai`, `waktu_mulai`, `tanggal_akhir`, `waktu_akhir`), `deadline_at > start_at`, dan `deadline_at` di masa depan saat publikasi.

---

## 8. Kebutuhan Fungsional (FR) & Status Implementasi

Prioritas: **M** MUST · **S** SHOULD.

| ID | Kebutuhan | P | UC | Status di Repo (`main` `4763825`) |
|---|---|---|---|---|
| **LND (Landing Page)** | | | | |
| FR-LND-01..03 | Halaman landing `/` interaktif (`CompetitionCatalogSection` deck 3D + Inertia `<Link>`, `PartnerSection`, `Team360Section`, `Navbar` & `Footer` responsif). | M/S | — | **Live Full-Stack** |
| **AUTH & USR** | | | | |
| FR-AUTH-01..02 | Login (throttling 5x/15 mnt, cek `is_active`, redirect `student` ke `/student`), Logout + flash toast, Role Middleware (`AuthPortal.jsx` bersih dari `advisor` & tanpa wiggle/scrollbar). | M | UC-01 | **Live Full-Stack & Tested** |
| FR-AUTH-03 | Self-Register Mahasiswa (`POST /register` via `StudentRegisterController`: nama, email, NIM, prodi, fakultas, angkatan, password; validasi unik NIM & email; simpan atomik ke `users` + `student_profiles`; auto-login ke `/student`). | M | UC-01 | **Live Full-Stack & Tested** |
| FR-USR-01..02 | Admin CRUD akun (`student`, `vendor`, `admin`), toggle aktif, reset password, filter/search. | M | UC-02 | **Live Full-Stack & Tested** |
| **LEC (Informasi Dosen)** | | | | |
| FR-LEC-01 | Admin CRUD **Informasi Dosen** (`informasi_dosen`, 20 atribut termasuk `jabatan_akademik` teks bebas, repeater `publikasi_terpilih` & foto). | M | UC-12 | **Live Full-Stack & Tested** (`InformasiDosenController`, `InformasiDosenCrudTest`) |
| FR-LEC-02 | Halaman **Informasi Dosen** (*read-only*) pada **sidebar Mahasiswa** (`/student/dosen` + modal detail `publikasi_terpilih`). | M | UC-13 | **Live Full-Stack & Tested** (`PortalController`) |
| **VND & CMP** | | | | |
| FR-VND-01..03 | Self-register Vendor, verifikasi/resend OTP Email, lengkapi profil organisasi + logo. | M | UC-05, UC-06 | **Live Full-Stack & Tested** |
| FR-CMP-01..02 | Vendor kelola post lomba + `CompetitionCatalogSeeder` (7 lomba demo); Admin moderasi, edit, *soft delete* (`removed`), pulihkan. | M | UC-03, UC-07 | **Live Full-Stack & Tested** |
| FR-CMP-03 | Katalog lomba aktif (`published`, `deadline_at >= NOW()`) di Landing & Portal Mahasiswa (`/student`, `/student/lomba/{id}`, adaptif *read-only* untuk Vendor). | M | UC-08 | **Live Full-Stack & Tested** (`PortalController`) |
| FR-CMP-04 | Bookmark lomba Mahasiswa (`POST /student/bookmark/{competition}`, tabel `competition_bookmarks`). | S | UC-08 | **Live Full-Stack & Tested** (`PortalController`) |
| **PRF, TEAM, CHAT & REG** | | | | |
| FR-PRF-01 | Mahasiswa kelola `bio`, `skills`, `portfolio_links` (`/student/profil`, `PATCH /student/profil`; data akademik *read-only* `DEC-07`; sinkron data Profil Vendor saat login Vendor). | M | UC-08 | **Live Full-Stack & Tested** (`PortalController`) |
| FR-TEAM-01 | Create Team (auto-create Group Chat tim). | M | UC-09 | **Frontend Prototype / Target Implementasi Berikutnya** (Model `Team` ada) |
| FR-TEAM-02 | Kirim permintaan gabung tim `open` + pesan singkat (1 arah). | M | UC-09 | **Frontend Prototype / Target Implementasi Berikutnya** (`useStudentPortal.js`) |
| FR-TEAM-03 | **Inbox Invite** Ketua Tim: tinjau pesan singkat, **Approve** (otomatis masuk tim & Group Chat) atau **Reject**. | M | UC-10 | **Frontend Prototype / Target Implementasi Berikutnya** |
| FR-TEAM-04 | Leader ubah `open`/`closed` & Kick member; Member `Leave`. | M | UC-10 | **Frontend Prototype / Target Implementasi Berikutnya** |
| FR-CHAT-01 | **Group Chat Tim** (pesan teks sederhana antar anggota tim aktif). | M | UC-14 | **Frontend Prototype / Target Implementasi Berikutnya** |
| FR-REG-01..02 | Leader daftar lomba (`Join Competition`), batalkan registrasi (`cancelled`). | M | UC-11 | **Frontend Prototype / Target Implementasi Berikutnya** (Model `CompetitionRegistration` ada) |
| FR-REG-03 | Dashboard Admin pantau daftar registrasi tim (*read-only*). | M | UC-04 | **Live Full-Stack & Tested** (`RegistrationMonitorController`) |

---

## 9. Kebutuhan Non-Fungsional (NFR)

| ID | Kebutuhan | Target / Ukuran Uji | P |
|---|---|---|---|
| **NFR-SEC-01** | Setiap rute terproteksi menerapkan Role Middleware (`admin`, `vendor`, `student`) + otorisasi kepemilikan (termasuk Inbox Invite Leader & Group Chat anggota tim) sehingga akses lintas role mengembalikan `HTTP 403`. | Tes otorisasi 403 di PHPUnit Feature Test | M |
| **NFR-SEC-02** | Proteksi CSRF aktif pada seluruh form Inertia/Laravel; sanitasi/escape output teks (termasuk pesan singkat & Group Chat) untuk mencegah XSS. | Uji input `<script>` tidak dieksekusi | M |
| **NFR-SEC-03** | Validasi berkas di sisi server (foto dosen ≤ 2 MB, poster lomba `jpg/jpeg/png/webp` ≤ 2 MB, logo vendor ≤ 1 MB; tolak SVG). | Uji penolakan MIME & ukuran di PHPUnit | M |
| **NFR-SEC-04** | Rate limit login `5x/15 menit` dan resend OTP `60 detik` (`HTTP 429`). Password & OTP selalu di-hash (`Hash::make`). | Uji batas percobaan di PHPUnit | M |
| **NFR-PERF-01** | Halaman landing & portal menjaga zero layout shift/overflow dan animasi compositor-friendly. | Audit viewport & DevTools | S |
| **NFR-PERF-02** | Paginasi daftar katalog (`12`/halaman) dan daftar panel Admin (`20` default, opsi `5–50`). | Uji paginasi & filter query string | M |
| **NFR-COMP-01** | Responsif bersih mulai lebar `360px`/`375px` (mobile) hingga `1920px` (desktop) dengan `0` horizontal overflow. | Verifikasi browser `375x812` & `1440x900` | M |
| **NFR-COMP-02** | Zona waktu penyimpanan UTC, evaluasi deadline & label tampilan `Asia/Jakarta` (WIB). | Konsistensi tanggal & deadline | M |
| **NFR-TEST-01** | `composer test` (PHPUnit) dan `npm run build` (Vite 8) harus lulus 100% sebelum merge ke `main`. Saat ini **50 tests (457 assertions)** lulus di `main` (`4763825`). | `composer test` + `npm run build` hijau | M |

---

## 10. Rancangan Data Model

### 10.1 Tabel yang Sudah Aktif di Repo (`database/migrations/` & `app/Models/`)

1. `users` (`App\Models\User`): `id`, `name`, `email` (unik), `phone` (unik nullable), `email_verified_at`, `password`, `role` (`student|vendor|admin`, default `student`), `is_active`, `otp_verified_at`, `organization_name`, `created_at`, `updated_at`.
2. `student_profiles` (`App\Models\StudentProfile`): `user_id` (FK), `nim` (unik), `major`, `faculty`, `cohort_year`, `bio`, `skills` (JSON), `portfolio_links` (JSON).
3. `vendor_profiles` (`App\Models\VendorProfile`): `user_id` (FK), `organization_name`, `category`, `logo_path`, `description`, `pic_name`, `pic_position`, `website_or_social_url`, `is_profile_complete`.
4. `otp_verifications` (`App\Models\OtpVerification`): `id`, `user_id` (FK), `email`, `code_hash`, `expires_at`, `verified_at`, `created_at`.
5. `competitions` (`App\Models\Competition`): `id`, `vendor_id` (FK), `title`, `category`, `poster_path`, `caption`, `registration_url`, `min_team_size`, `max_team_size`, `requires_advisor` *(dikunci `false`)*, `deadline_at`, `status` (`published|archived|removed`), `removed_reason`, `created_at`, `updated_at`.
6. `competition_bookmarks` (`App\Models\CompetitionBookmark` — **Live**): `id`, `user_id` (FK), `competition_id` (FK), `created_at` — unik (`user_id`, `competition_id`).
7. `teams` (`App\Models\Team`): `id`, `team_code` (unik), `name`, `leader_id` (FK), `member_status` (`open|closed`), `description`, `needed_skills` (JSON), `created_at`, `updated_at`.
8. `competition_registrations` (`App\Models\CompetitionRegistration`): `id`, `team_id` (FK), `competition_id` (FK), `status` (`registered|cancelled`), `member_snapshot` (JSON), `created_at`, `updated_at`.
9. `informasi_dosen` (`App\Models\InformasiDosen` — **Live**): `id`, `nip` (unik), `nama`, `jabatan_akademik`, `program_studi`, `fakultas`, `lokasi_ruangan`, `pendidikan_terakhir`, `foto_path`, `email` (unik), `tautan_scholar`, `tautan_sinta`, `tautan_linkedin`, `jumlah_publikasi`, `jumlah_scopus`, `peringkat_sinta`, `h_index`, `fokus_riset`, `kategori_lomba` (JSON), `keahlian`, `publikasi_terpilih` (JSON), `created_at`, `updated_at`.

### 10.2 Tabel Target Implementasi Berikutnya (Backend Tim, Inbox Invite & Group Chat)

10. `team_members`: `id`, `team_id` (FK), `user_id` (FK), `role` (`leader|member`), `joined_at` — unik (`team_id`, `user_id`).
11. `team_join_requests` *(Inbox Invite 1 Arah)*: `id`, `team_id` (FK), `user_id` (FK, pelamar), `message` (pesan singkat), `status` (`pending|approved|rejected`), `reviewed_at`, `created_at`, `updated_at`.
12. `team_chats` & `team_chat_messages` *(Group Chat Tim)*:
    - `team_chats`: `id`, `team_id` (FK, unik — 1 tim = 1 group chat), `created_at`, `updated_at`.
    - `team_chat_messages`: `id`, `team_chat_id` (FK), `user_id` (FK), `body` (pesan teks sederhana), `created_at`, `updated_at`.

---

## 11. Use Case & Skenario (14 UC Inti)

| UC | Nama | Aktor Primer | Status Implementasi (`main` `4763825`) |
|---|---|---|---|
| UC-01 | Login, Logout & Self-Register Mahasiswa | Semua role; Mahasiswa | **Live (Full-Stack + Tested)** |
| UC-02 | Kelola Akun Pengguna | Admin | **Live (Tested)** |
| UC-03 | Moderasi Post Lomba | Admin | **Live (Tested)** |
| UC-04 | Pantau Daftar Registrasi Tim (*Read-Only*) | Admin | **Live (Tested)** |
| UC-05 | Registrasi Vendor & Verifikasi OTP Email | Vendor | **Live (Tested)** |
| UC-06 | Lengkapi & Ubah Profil Vendor | Vendor | **Live (Tested)** |
| UC-07 | Kelola Post Lomba | Vendor | **Live (Tested)** |
| UC-08 | Kelola Portofolio, Cari Katalog & Bookmark Lomba | Mahasiswa | **Live (Full-Stack + Tested)** (`PortalController`) |
| UC-09 | Buat Tim (Auto-Create Group Chat) & Kirim Permintaan Gabung (1 Arah) | Mahasiswa | **Frontend Prototype / Target Implementasi Berikutnya** |
| UC-10 | Kelola Inbox Invite (Approve/Reject) & Keanggotaan Tim | Leader; Member | **Frontend Prototype / Target Implementasi Berikutnya** |
| UC-11 | Daftar Lomba (`Join Competition`) | Leader | **Frontend Prototype / Target Implementasi Berikutnya** |
| UC-12 | Kelola Informasi Dosen (CRUD) | Admin | **Live (Full-Stack + Tested)** |
| UC-13 | Lihat Direktori Informasi Dosen (Sidebar) | Mahasiswa | **Live (Full-Stack + Tested)** (`PortalController`) |
| UC-14 | Group Chat Tim (Pesan Teks Sederhana) | Anggota Tim (`leader` & `member`) | **Frontend Prototype / Target Implementasi Berikutnya** |

---

## 12. Diagram UML (Mermaid)

### 12.1 Use Case Diagram

```mermaid
flowchart LR
    Admin([Admin Kemahasiswaan])
    Vendor([Vendor])
    Student([Mahasiswa])
    Leader([Leader Tim])

    UC01((UC-01 Login, Logout & Self-Reg))
    UC02((UC-02 Kelola Akun Pengguna))
    UC03((UC-03 Moderasi Post Lomba))
    UC04((UC-04 Pantau Registrasi Tim))
    UC12((UC-12 CRUD Informasi Dosen))

    UC05((UC-05 Register & OTP Email))
    UC06((UC-06 Profil Vendor))
    UC07((UC-07 Kelola Post Lomba))

    UC08((UC-08 Portofolio, Katalog & Bookmark))
    UC09((UC-09 Buat Tim & Lamar Gabung))
    UC10((UC-10 Inbox Invite & Anggota Tim))
    UC11((UC-11 Daftar Lomba))
    UC13((UC-13 Lihat Informasi Dosen))
    UC14((UC-14 Group Chat Tim))

    Admin --> UC01
    Admin --> UC02
    Admin --> UC03
    Admin --> UC04
    Admin --> UC12

    Vendor --> UC01
    Vendor --> UC05
    Vendor --> UC06
    Vendor --> UC07

    Student --> UC01
    Student --> UC08
    Student --> UC09
    Student --> UC13
    Student --> UC14

    Leader --> UC10
    Leader --> UC11
```

### 12.2 Class Diagram (Model Aktual + Target V3.4)

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string role
        +bool is_active
    }
    class InformasiDosen {
        +int id
        +string nip
        +string nama
        +string jabatan_akademik
        +string program_studi
        +string fakultas
        +string email
        +json kategori_lomba
        +json publikasi_terpilih
    }
    class Competition {
        +int id
        +int vendor_id
        +string title
        +string category
        +string status
    }
    class CompetitionBookmark {
        +int id
        +int user_id
        +int competition_id
    }
    class Team {
        +int id
        +string team_code
        +string name
        +int leader_id
        +string member_status
    }
    class TeamJoinRequest {
        +int id
        +int team_id
        +int user_id
        +text message
        +string status
    }
    class TeamChat {
        +int id
        +int team_id
    }
    class TeamChatMessage {
        +int id
        +int team_chat_id
        +int user_id
        +text body
    }
    class CompetitionRegistration {
        +int id
        +int team_id
        +int competition_id
        +string status
        +json member_snapshot
    }

    User "1" --> "0..*" CompetitionBookmark : bookmarks
    Competition "1" --> "0..*" CompetitionBookmark : bookmarked_by
    User "1" --> "0..*" Team : leads
    Team "1" --> "0..*" TeamJoinRequest : receives
    User "1" --> "0..*" TeamJoinRequest : submits
    Team "1" --> "1" TeamChat : auto-creates
    TeamChat "1" --> "0..*" TeamChatMessage : contains
    User "1" --> "0..*" TeamChatMessage : sends
    Team "1" --> "0..*" CompetitionRegistration : submits
    Competition "1" --> "0..*" CompetitionRegistration : receives
```

### 12.3 Activity Diagram — Alur Gabung Tim 1 Arah & Group Chat

```mermaid
flowchart TD
    A([Mahasiswa melihat tim berstatus open]) --> B[Kirim permintaan gabung + pesan singkat]
    B --> C[Masuk ke Inbox Invite Leader status: pending]
    C --> D{Leader meninjau pesan singkat}
    D -->|Approve| E[Status request: approved]
    E --> F[Tambah ke team_members & Group Chat tim]
    F --> G([Anggota dapat mengirim pesan teks di Group Chat])
    D -->|Reject| H([Status request: rejected])
```

---

## 13. Register Keputusan, Pertanyaan Terbuka & Langkah Berikutnya

### 13.1 Register Keputusan

| ID | Keputusan | Alasan |
|---|---|---|
| DEC-01 | OTP Vendor dikirim via **Email (Laravel Mail)**; nomor HP PIC tetap wajib & unik. | Gratis, instan, tanpa pengadaan SMS gateway. |
| DEC-02 | Seluruh fitur **SIMKATMAWA** & **aksi role Dosen** dihapus. | Fokus produk pada ekosistem Mahasiswa–Vendor–Admin. |
| DEC-03 | **Informasi Dosen (`informasi_dosen`)** dikelola Admin (CRUD 20 atribut) dan tampil *read-only* di sidebar Mahasiswa (`/student/dosen`). | Mahasiswa tetap mendapat referensi dosen pembimbing tanpa kompleksitas akun/approval dosen. |
| DEC-04 | **Gabung Tim 1 Arah** (Pelamar + pesan singkat → **Inbox Invite** Leader → Approve/Reject). | Mencegah masuk tim sembarangan sekaligus menghindari kerumitan chat 1-on-1 atau invite 2 arah. |
| DEC-05 | **Group Chat Tim** otomatis dibuat saat *Create Team* (teks sederhana). | Memfasilitasi koordinasi tim setelah terbentuk/di-Approve tanpa overhead WebSocket/lampiran file di MVP. |
| DEC-06 | **Self-Register Mahasiswa (`FR-AUTH-03`)** & **Bookmark Lomba (`FR-CMP-04`)** diimplementasikan penuh dan terhubung ke database. | Menyelaraskan alur onboarding & kurasi lomba Mahasiswa. |
| DEC-07 | Data akademik mahasiswa (`nim`, `major`, `faculty`, `cohort_year`) bersifat *read-only* pada `/student/profil`; hanya `bio`, `skills`, dan `portfolio_links` yang dapat diubah Mahasiswa. | Menjaga integritas data akademik mahasiswa. |

### 13.2 Pertanyaan Terbuka (Sebelum Integrasi Backend Tim & Go-Live)

| ID | Pertanyaan | Status / Pemilik Keputusan | Dibutuhkan Sebelum |
|---|---|---|---|
| **Q-01** | Apakah akun Mahasiswa hasil self-register langsung aktif otomatis? | **Terjawab (Live):** Ya, `StudentRegisterController` menyimpan atomik ke `users` + `student_profiles` dan auto-login ke `/student`. | Selesai (`4763825`) |
| **Q-02** | Penempatan akses UI Portal Mahasiswa setelah login `student`. | **Terjawab (Live):** Login `student` langsung redirect ke `/student`. | Selesai (`4763825`) |
| **Q-03** | Konfigurasi SMTP produksi (Gmail App Password / layanan transactional email) untuk pengiriman OTP Vendor. | Tim IT / DevOps | Sebelum Go-Live |

### 13.3 Langkah Berikutnya (Sinkronisasi Repo)

1. Implementasi backend modul **Tim, Inbox Invite 1 Arah, Group Chat Tim, dan Registrasi Lomba Leader**: migrasi `team_members`, `team_join_requests`, `team_chats`, `team_chat_messages`, serta controller untuk `/student/tim`, `/student/pesan`, dan aksi `Join Competition` (`competition_registrations`).
2. Lengkapi PHPUnit Feature Test untuk seluruh alur `TEAM`, `CHAT`, dan `REG` Leader.

---

## 14. Development Milestone (Ringkasan Per Hari dari Git)

Ringkasan progres pengembangan proyek `calon-lomba` berdasarkan riwayat commit (`git log --all --date=short`):

| Tanggal | Ringkasan Capaian Hari Itu | Branch Terkait | Owner / Kontributor |
|---|---|---|---|
| **2026-11-21** | Inisiasi repositori dan kerangka awal proyek Laravel. | `main`, `dev-dicky`, `update-prd` | Dicky Karillo Redinata |
| **2026-11-26** | Setup Inertia.js + React dan pembaruan `.gitignore`. | `origin/dev_dapa` | Dicky Karillo Redinata |
| **2026-11-27** | Implementasi inti: panel Admin (tanpa role advisor), autentikasi (`UC-01`), portal Vendor (`UC-05`, `UC-06`, `UC-07` & profil Konsep A), Landing Page & Portal Auth CaLo, serta perbaikan routing auth per role. | `main`, `dev-dicky`, `update-prd` | Dicky Karillo Redinata, M Daffa Arrafi |
| **2026-11-28** | Penyempurnaan UI/UX Landing Page & Auth (*fanned card deck* 3D flip, *mobile view*, Partner Wallet Pass, maskot 3D, integrasi `VerifyOtp` `AuthPortal`). | `main`, `dev-dicky`, `update-prd` | Dicky Karillo Redinata |
| **2026-11-29** | **Merge `main` (`4763825`) & Portal Mahasiswa Live:** `Team360Section`, `StudentRegisterController` (`FR-AUTH-03`), `CompetitionCatalogSeeder`, Admin CRUD Informasi Dosen (`jabatan_akademik` teks bebas & repeater `publikasi_terpilih`), serta `PortalController` (Katalog Lomba, Bookmark `competition_bookmarks`, Direktori Informasi Dosen, Profil & Portofolio `DEC-07`, sinkronisasi Vendor/Admin di `/student`, Logout + flash toast). Total **50 PHPUnit tests / 457 assertions** lulus. | `main` (`4763825`) | Dicky Karillo Redinata |

---

## 15. Risiko, Definition of Done & Traceability

### 15.1 Risiko Utama & Mitigasi

| ID | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| **RSK-01** | Route preview `/student/tim` & `/student/pesan` masih menggunakan state lokal frontend (`useStudentPortal.js`). | Pengguna mengira data tim, inbox invite, dan group chat tersimpan permanen di database. | Selesaikan implementasi backend `TEAM` & `CHAT` sesuai §13.3 sebelum rilis produksi. |
| **RSK-02** | Email OTP Vendor masuk spam atau gagal terkirim di produksi. | Vendor terhambat memverifikasi akun. | Gunakan SMTP terverifikasi (SPF/DKIM) + pertahankan jeda resend 60 detik (`Q-03`). |
| **RSK-03** | Aksi daftar lomba tim oleh Leader (`Join Competition`) masih prototipe frontend. | Data registrasi tim baru dari sisi Mahasiswa belum masuk ke `competition_registrations`. | Sambungkan aksi `Join Competition` Leader ke tabel `competition_registrations` beserta PHPUnit Feature Test. |

### 15.2 Definition of Done (DoD)

* **Fase Saat Ini (`main` `4763825`):** seluruh PHPUnit Feature Test backend aktif lulus (`composer test`: **50 tests / 457 assertions**), bundle produksi bersih (`npm run build`), tampilan desktop & mobile (`360px/375px+`) terverifikasi tanpa overflow, dan `PRD.md` V3.4 sinkron.
* **Rilis Penuh V3.4 (Pasca Integrasi Backend Tim, Chat & Registrasi Leader):** migrasi `team_members`, `team_join_requests`, `team_chats`, `team_chat_messages`, controller & otorisasi `TEAM`/`CHAT`/`REG` Leader, serta seluruh PHPUnit test hijau sebelum UAT.

### 15.3 Traceability

| Goal | Requirement Utama | Use Case |
|---|---|---|
| **G1** Katalog, Bookmark, Portofolio, Tim (1 Arah), Group Chat & Registrasi | `FR-LND-01..03`, `FR-AUTH-03`, `FR-CMP-03..04`, `FR-PRF-01`, `FR-TEAM-01..04`, `FR-CHAT-01`, `FR-REG-01..02` | `UC-01`, `UC-08`, `UC-09`, `UC-10`, `UC-11`, `UC-14` |
| **G2** Wadah Lomba Terverifikasi OTP & Moderasi | `FR-VND-01..03`, `FR-CMP-01..02` | `UC-03`, `UC-05`, `UC-06`, `UC-07` |
| **G3** Direktori Informasi Dosen & Pengelolaan Terpusat | `FR-AUTH-01..02`, `FR-USR-01..02`, `FR-LEC-01..02`, `FR-REG-03` | `UC-01`, `UC-02`, `UC-04`, `UC-12`, `UC-13` |
