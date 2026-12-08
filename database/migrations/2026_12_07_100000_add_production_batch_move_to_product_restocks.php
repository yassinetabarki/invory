<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * INV-40-a (ADR-0022): names the production move that made a restock.
 *
 * `product_restocks.production_batch_move_id` points at the `Stock` entry Put in stock writes, so the live board's daily counter counts
 * production only and takes an undone restock back off. It is nullable: a manual restock has none. `restrictOnDelete` keeps a move a
 * restock names. No other column and no orders index.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_restocks', function (Blueprint $table): void {
            $table->foreignId('production_batch_move_id')
                ->nullable()
                ->index()
                ->constrained('production_batch_moves')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        // The index goes before the column; dropping the foreign key rebuilds the table on SQLite.
        Schema::table('product_restocks', function (Blueprint $table): void {
            $table->dropIndex(['production_batch_move_id']);
        });

        Schema::table('product_restocks', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('production_batch_move_id');
        });
    }
};
