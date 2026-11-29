<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'nim',
        'prodi',
        'fakultas',
        'angkatan',
        'bio',
        'skills',
        'portfolio_links',
    ];

    protected function casts(): array
    {
        return [
            'angkatan' => 'integer',
            'skills' => 'array',
            'portfolio_links' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
