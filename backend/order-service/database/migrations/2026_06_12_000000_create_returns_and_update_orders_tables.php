<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->decimal('subtotal', 15, 2)->default(0);
            $table->decimal('coupon_discount', 15, 2)->default(0);
            $table->decimal('points_discount', 15, 2)->default(0);
            $table->integer('points_earned')->default(0);
            $table->integer('points_used')->default(0);
        });

        Schema::create('return_requests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('order_id');
            $table->unsignedBigInteger('user_id');
            $table->string('reason');
            $table->text('description')->nullable();
            $table->string('status')->default('pending'); // pending, approved, rejected, completed
            $table->decimal('refund_amount', 15, 2)->default(0);
            $table->string('admin_note')->nullable();
            $table->timestamps();

            $table->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('return_requests');
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['subtotal', 'coupon_discount', 'points_discount', 'points_earned', 'points_used']);
        });
    }
};
