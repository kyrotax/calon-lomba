<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class StudentRegisterController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'min:2', 'max:100'],
            'nim' => ['required', 'string', 'min:5', 'max:20', 'unique:student_profiles,nim'],
            'prodi' => ['required', 'string', 'min:2', 'max:100'],
            'fakultas' => ['nullable', 'string', 'max:100'],
            'angkatan' => ['nullable', 'integer', 'min:2000', 'max:2100'],
            'email' => ['required', 'string', 'email', 'max:191', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'nama.required' => 'Nama lengkap wajib diisi.',
            'nama.min' => 'Nama lengkap minimal 2 karakter.',
            'nim.required' => 'NIM wajib diisi.',
            'nim.min' => 'NIM minimal 5 karakter.',
            'nim.unique' => 'NIM sudah terdaftar.',
            'prodi.required' => 'Program Studi wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.required' => 'Password wajib diisi.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok dengan password.',
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => trim($validated['nama']),
                'email' => strtolower(trim($validated['email'])),
                'password' => $validated['password'],
                'role' => 'student',
                'is_active' => true,
            ]);

            StudentProfile::create([
                'user_id' => $user->id,
                'nim' => trim($validated['nim']),
                'prodi' => trim($validated['prodi']),
                'fakultas' => filled($validated['fakultas'] ?? null) ? trim($validated['fakultas']) : '-',
                'angkatan' => $validated['angkatan'] ?? (int) date('Y'),
            ]);

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/student');
    }
}
