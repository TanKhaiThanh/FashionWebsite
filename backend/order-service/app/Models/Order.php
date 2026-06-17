<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'total_amount', 'status', 'shipping_address', 'payment_method',
        'subtotal', 'coupon_discount', 'points_discount', 'points_earned', 'points_used'
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
