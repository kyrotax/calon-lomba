<?php

namespace App\Policies;

use App\Models\Competition;
use App\Models\User;

class CompetitionPolicy
{
    public function view(User $user, Competition $competition): bool
    {
        return $user->role === 'admin' || (int) $competition->user_id === (int) $user->id;
    }

    public function update(User $user, Competition $competition): bool
    {
        return $user->role === 'admin' || (int) $competition->user_id === (int) $user->id;
    }

    public function delete(User $user, Competition $competition): bool
    {
        return $user->role === 'admin' || (int) $competition->user_id === (int) $user->id;
    }
}
