<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        try {
            DB::statement('ALTER TABLE products ADD COLUMN category_id BIGINT UNSIGNED NULL');
            DB::statement('ALTER TABLE products ADD FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE');
        } catch (\Exception $e) {
            // Column may already exist
        }
    }

    public function down(): void
    {
        try {
            DB::statement('ALTER TABLE products DROP FOREIGN KEY products_category_id_foreign');
            DB::statement('ALTER TABLE products DROP COLUMN category_id');
        } catch (\Exception $e) {
            // Ignore errors
        }
    }
};
