<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    protected function prepareForValidation(): void
    {
        $noHp = $this->input('no_hp');
        if (is_string($noHp) && $noHp !== '') {
            $cleaned = preg_replace('/[\s\-().]+/', '', trim($noHp));
            if (str_starts_with($cleaned, '08')) {
                $cleaned = '+62' . substr($cleaned, 1);
            }
            $this->merge(['no_hp' => $cleaned]);
        } else {
            $this->merge(['no_hp' => null]);
        }

        if ($this->has('nim') && is_string($this->input('nim'))) {
            $this->merge(['nim' => trim($this->input('nim'))]);
        }
    }

    public function rules(): array
    {
        $targetUser = $this->route('user');
        $userId = $targetUser?->id;
        $profileId = $targetUser?->studentProfile?->id;
        $isMahasiswa = $this->input('peran') === 'mahasiswa';

        return [
            'nama' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'peran' => ['required', 'string', Rule::in(['mahasiswa', 'vendor', 'admin'])],
            'no_hp' => ['nullable', 'string', 'regex:/^\+62[0-9]{9,13}$/', Rule::unique('users', 'phone')->ignore($userId)],
            'nama_organisasi' => ['nullable', 'string', 'max:255'],
            'nim' => [
                Rule::requiredIf($isMahasiswa),
                'nullable',
                'string',
                'min:5',
                'max:20',
                'alpha_num',
                Rule::unique('student_profiles', 'nim')->ignore($profileId),
            ],
            'prodi' => [Rule::requiredIf($isMahasiswa), 'nullable', 'string', 'max:255'],
            'fakultas' => [Rule::requiredIf($isMahasiswa), 'nullable', 'string', 'max:255'],
            'angkatan' => [Rule::requiredIf($isMahasiswa), 'nullable', 'integer', 'min:2000', 'max:2100'],
        ];
    }

    public function messages(): array
    {
        return [
            'peran.in' => 'Peran harus salah satu dari: mahasiswa, vendor, atau admin.',
            'no_hp.regex' => 'Format nomor HP harus E.164 (+62 diikuti 9-13 digit angka).',
            'no_hp.unique' => 'Nomor HP sudah digunakan oleh akun lain.',
            'nim.unique' => 'NIM sudah terdaftar pada mahasiswa lain.',
            'email.unique' => 'Email sudah terdaftar.',
        ];
    }
}
