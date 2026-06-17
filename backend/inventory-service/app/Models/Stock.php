<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Stock extends Model
{
    protected $fillable = ['product_id', 'product_variant_id', 'available_qty', 'reserved_qty', 'warehouse_location'];
}
