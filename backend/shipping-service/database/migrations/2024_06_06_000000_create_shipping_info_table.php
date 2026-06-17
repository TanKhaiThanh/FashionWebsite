<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipping_info', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('order_id');
            $table->string('recipient_name');
            $table->string('address');
            $table->string('phone_number');
            $table->string('tracking_number')->nullable();
            $table->string('status')->default('pending'); // pending, shipping, delivered
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipping_info');
    }
};
