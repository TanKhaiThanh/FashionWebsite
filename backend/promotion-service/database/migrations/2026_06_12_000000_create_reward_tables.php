<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('membership_tiers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->integer('min_points')->default(0);
            $table->decimal('multiplier', 5, 2)->default(1.0);
            $table->timestamps();
        });

        Schema::create('user_points', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->unique();
            $table->integer('balance')->default(0);
            $table->integer('lifetime_points')->default(0);
            $table->timestamps();
        });

        Schema::create('point_transactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->integer('points');
            $table->string('type'); // earn, redeem, refund, adjust
            $table->string('reference_type')->nullable(); // order, system, etc.
            $table->string('reference_id')->nullable();
            $table->string('description')->nullable();
            $table->timestamps();
            
            $table->foreign('user_id')->references('user_id')->on('user_points')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('point_transactions');
        Schema::dropIfExists('user_points');
        Schema::dropIfExists('membership_tiers');
    }
};
