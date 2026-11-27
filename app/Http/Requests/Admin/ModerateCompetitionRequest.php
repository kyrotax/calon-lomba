<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ModerateCompetitionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:255'],
            'kategori' => ['required', 'string', 'max:100'],
            'tautan_pendaftaran' => ['nullable', 'url', 'max:500'],
            'waktu_mulai' => ['nullable', 'date'],
            'waktu_berakhir' => [
                'required',
                'date',
                'after:waktu_mulai',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'waktu_berakhir.after' => 'Waktu berakhir harus lebih lambat dari waktu mulai.',
        ];
    }
}
