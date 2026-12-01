<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * INV-32-a (AC-1): the hand-set order status. The column stores the enum's stable key only; its label lives in App\Enums\OrderStatus and
 * is never stored. The default is the backfill: every order that exists, soft-deleted included, reads Confirmé.
 *
 * The index serves the Order status filter and the list order (INV-32-e). No DB CHECK: the enum is the single source, and this default is
 * the only key literal in SQL. Portable on PostgreSQL and SQLite.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->string('order_status', 32)->default('confirme');

            $table->index(['workshop_id', 'order_status', 'ordered_on', 'id']);
        });
    }

    public function down(): void
    {
        // The index goes first, then the column (one statement each: SQLite rebuilds the table for the column).
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropIndex(['workshop_id', 'order_status', 'ordered_on', 'id']);
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn('order_status');
        });
    }
};
