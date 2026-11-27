<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorProfile extends Model
{
    protected $fillable = [
        'user_id',
        'organization_name',
        'organization_type',
        'description',
        'website_url',
        'contact_email',
        'contact_phone',
        'logo_path',
        'is_profile_complete',
    ];

    protected function casts(): array
    {
        return [
            'is_profile_complete' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
