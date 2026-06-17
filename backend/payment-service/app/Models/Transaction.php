<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = ['order_id', 'vnpay_transaction_id', 'amount', 'status', 'payload'];
}
