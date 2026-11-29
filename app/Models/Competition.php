<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Competition extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'category',
        'description',
        'registration_url',
        'poster_path',
        'min_team_size',
        'max_team_size',
        'requires_advisor',
        'start_at',
        'deadline_at',
        'status',
        'removed_reason',
        'removed_at',
    ];

    protected function casts(): array
    {
        return [
            'start_at' => 'datetime',
            'deadline_at' => 'datetime',
            'removed_at' => 'datetime',
            'min_team_size' => 'integer',
            'max_team_size' => 'integer',
            'requires_advisor' => 'boolean',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(CompetitionRegistration::class);
    }

    public function bookmarks(): HasMany
    {
        return $this->hasMany(CompetitionBookmark::class);
    }
}
