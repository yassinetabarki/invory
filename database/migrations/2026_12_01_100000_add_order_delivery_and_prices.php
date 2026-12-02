<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-39-a (AC-1, AC-2, AC-3): the order's own delivery City and Address 1, and the price snapshot.
 *
 * `orders.total_price` and `order_lines.unit_price` are decimal strings at scale 4 (null = No price; `0.0000` is a real price);
 * `orders.prices_saved_at` marks that a snapshot happened (null = an order from before INV-39). No default and no backfill: every
 * order and line that exists stays null. No new index: this card adds no sort or filter on delivery or money.
 *
 * PostgreSQL only: CHECKs that both prices are null or non-negative. SQLite relies on the application rules.
 * `down()` drops the checks first, then the line's column, then the order's four columns; each column its own statement, because SQLite
 * rebuilds the table for a drop.
 */
return new class extends Migration
{
    /** @var array<string, array{0: string, 1: string}> constraint => [table, condition] */
    private const CHECKS = [
        'orders_total_price_check' => ['orders', 'total_price IS NULL OR total_price >= 0'],
        'order_lines_unit_price_check' => ['order_lines', 'unit_price IS NULL OR unit_price >= 0'],
    ];

    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->string('delivery_city', 60)->nullable();
            $table->string('delivery_address', 200)->nullable();
            $table->decimal('total_price', 20, 4)->nullable();
            $table->timestamp('prices_saved_at')->nullable();
        });

        Schema::table('order_lines', function (Blueprint $table): void {
            $table->decimal('unit_price', 12, 4)->nullable();
        });

        if (DB::getDriverName() === 'pgsql') {
            foreach (self::CHECKS as $name => [$table, $condition]) {
                DB::statement("ALTER TABLE {$table} ADD CONSTRAINT {$name} CHECK ({$condition})");
            }
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            foreach (self::CHECKS as $name => [$table]) {
                DB::statement("ALTER TABLE {$table} DROP CONSTRAINT IF EXISTS {$name}");
            }
        }

        // The line first, then the order: the prices go with the columns (one statement each: SQLite rebuilds the table).
        Schema::table('order_lines', function (Blueprint $table): void {
            $table->dropColumn('unit_price');
        });

        foreach (['delivery_city', 'delivery_address', 'total_price', 'prices_saved_at'] as $column) {
            Schema::table('orders', function (Blueprint $table) use ($column): void {
                $table->dropColumn($column);
            });
        }
    }
};
