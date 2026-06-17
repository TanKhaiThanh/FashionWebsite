<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReturnRequest extends Model
{
    protected $fillable = [
        'order_id', 'user_id', 'reason', 'description', 
        'status', 'refund_amount', 'admin_note'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
