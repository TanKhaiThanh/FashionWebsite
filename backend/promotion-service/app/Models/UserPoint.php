<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserPoint extends Model
{
    protected $fillable = ['user_id', 'balance', 'lifetime_points'];

    public function transactions()
    {
        return $this->hasMany(PointTransaction::class, 'user_id', 'user_id');
    }

    public function getCurrentTierAttribute()
    {
        return MembershipTier::where('min_points', '<=', $this->lifetime_points)
                             ->orderBy('min_points', 'desc')
                             ->first();
    }
}
