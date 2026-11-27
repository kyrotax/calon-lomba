<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    private const ROLE_TO_DB = [
        'mahasiswa' => 'student',
        'vendor' => 'vendor',
        'admin' => 'admin',
    ];

    private const DB_TO_ROLE = [
        'student' => 'mahasiswa',
        'vendor' => 'vendor',
        'admin' => 'admin',
    ];

    public function index(Request $request): Response
    {
        $peran = $request->string('peran')->toString() ?: 'semua';
        if (! in_array($peran, ['semua', 'mahasiswa', 'vendor', 'admin'], true)) {
            $peran = 'semua';
        }

        $cari = trim($request->string('cari')->toString());
        $perHalaman = (int) $request->input('per_halaman', 20);
        if (! in_array($perHalaman, [5, 10, 20, 25, 50], true)) {
            $perHalaman = 20;
        }

        $query = User::with('studentProfile')
            ->whereIn('role', ['student', 'vendor', 'admin']);

        if ($peran !== 'semua') {
            $query->where('role', self::ROLE_TO_DB[$peran]);
        }

        if ($cari !== '') {
            $query->where(function ($q) use ($cari) {
                $q->where('name', 'like', "%{$cari}%")
                    ->orWhere('email', 'like', "%{$cari}%")
                    ->orWhere('phone', 'like', "%{$cari}%")
                    ->orWhere('organization_name', 'like', "%{$cari}%")
                    ->orWhereHas('studentProfile', function ($sq) use ($cari) {
                        $sq->where('nim', 'like', "%{$cari}%")
                            ->orWhere('prodi', 'like', "%{$cari}%");
                    });
            });
        }

        $pengguna = $query->latest()
            ->paginate($perHalaman)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'nama' => $u->name,
                'email' => $u->email,
                'peran' => self::DB_TO_ROLE[$u->role] ?? $u->role,
                'no_hp' => $u->phone,
                'status_aktif' => (bool) $u->is_active,
                'otp_terverifikasi' => $u->otp_verified_at !== null,
                'nama_organisasi' => $u->organization_name,
                'nim' => $u->studentProfile?->nim,
                'prodi' => $u->studentProfile?->prodi,
                'fakultas' => $u->studentProfile?->fakultas,
                'angkatan' => $u->studentProfile?->angkatan,
            ]);

        return Inertia::render('Admin/Users/Index', [
            'pengguna' => $pengguna,
            'filter' => [
                'peran' => $peran,
                'cari' => $cari,
                'per_halaman' => $perHalaman,
            ],
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $dbRole = self::ROLE_TO_DB[$data['peran']];

        DB::transaction(function () use ($data, $dbRole) {
            $user = User::create([
                'name' => $data['nama'],
                'email' => $data['email'],
                'role' => $dbRole,
                'phone' => $data['no_hp'] ?? null,
                'password' => Hash::make($data['kata_sandi']),
                'is_active' => true,
                'organization_name' => $data['nama_organisasi'] ?? null,
            ]);

            if ($dbRole === 'student') {
                $user->studentProfile()->create([
                    'nim' => $data['nim'],
                    'prodi' => $data['prodi'],
                    'fakultas' => $data['fakultas'],
                    'angkatan' => (int) $data['angkatan'],
                ]);
            }
        });

        return back()->with('success', 'Akun pengguna berhasil dibuat.');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();
        $dbRole = self::ROLE_TO_DB[$data['peran']];

        DB::transaction(function () use ($user, $data, $dbRole) {
            $user->update([
                'name' => $data['nama'],
                'email' => $data['email'],
                'role' => $dbRole,
                'phone' => $data['no_hp'] ?? null,
                'organization_name' => $data['nama_organisasi'] ?? null,
            ]);

            if ($dbRole === 'student') {
                $user->studentProfile()->updateOrCreate(
                    ['user_id' => $user->id],
                    [
                        'nim' => $data['nim'],
                        'prodi' => $data['prodi'],
                        'fakultas' => $data['fakultas'],
                        'angkatan' => (int) $data['angkatan'],
                    ]
                );
            }
        });

        return back()->with('success', 'Data pengguna berhasil diperbarui.');
    }

    public function toggleActive(Request $request, User $user): RedirectResponse
    {
        if ($user->is_active) {
            if ($user->id === $request->user()->id) {
                throw ValidationException::withMessages([
                    'status_aktif' => 'Anda tidak dapat menonaktifkan akun Anda sendiri (BR-AUTH-05).',
                ]);
            }

            if ($user->role === 'admin') {
                $activeAdminCount = User::where('role', 'admin')
                    ->where('is_active', true)
                    ->count();

                if ($activeAdminCount <= 1) {
                    throw ValidationException::withMessages([
                        'status_aktif' => 'Tidak dapat menonaktifkan Admin aktif terakhir (BR-AUTH-05).',
                    ]);
                }
            }
        }

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', 'Status aktif pengguna berhasil diperbarui.');
    }

    public function resetPassword(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'kata_sandi' => ['required', 'string', 'min:8'],
        ]);

        $user->update([
            'password' => Hash::make($validated['kata_sandi']),
        ]);

        return back()->with('success', 'Kata sandi pengguna berhasil direset.');
    }
}
