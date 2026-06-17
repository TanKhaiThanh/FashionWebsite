<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    use HasFactory;

    protected $fillable = [
        'code', 'type', 'value', 'min_order_value', 'max_discount_amount', 'usage_limit', 
        'coupon_category', 'exclude_sale_items', 'is_active', 'starts_at', 'expires_at'
    ];
}
