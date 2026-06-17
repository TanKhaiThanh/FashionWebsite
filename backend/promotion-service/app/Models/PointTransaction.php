<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PointTransaction extends Model
{
    protected $fillable = ['user_id', 'points', 'type', 'reference_type', 'reference_id', 'description'];
}
