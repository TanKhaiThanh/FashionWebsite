<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stocks', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id'); // From Catalog service
            $table->unsignedBigInteger('product_variant_id')->nullable();
            $table->integer('available_qty')->default(0);
            $table->integer('reserved_qty')->default(0);
            $table->string('warehouse_location')->nullable();
            
            $table->unique(['product_id', 'product_variant_id']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stocks');
    }
};
