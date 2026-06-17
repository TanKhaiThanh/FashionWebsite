<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Shipping extends Model
{
    protected $fillable = ['order_id', 'shipper_id', 'tracking_number', 'status', 'proof_image_url'];
}
