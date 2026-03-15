<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2);
            $table->decimal('discount_price', 10, 2)->nullable();
            $table->enum('unit', ['kg', 'lb', 'piece', 'bunch', 'bag', 'liter', 'dozen']);
            $table->integer('stock_quantity')->default(0);
            $table->integer('min_order_quantity')->default(1);
            $table->enum('status', ['active', 'inactive', 'sold_out'])->default('active');
            $table->date('harvest_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->boolean('is_organic')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->timestamp('posted_at')->useCurrent();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'category_id', 'is_featured', 'posted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};