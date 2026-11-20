<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-34-a (ADR-0032): what a forward or back move did to the batch its entry sits on. A move writes its entry on the batch that holds
 * the units afterwards (the join target, or the new split batch), so only `moved` (the whole batch changed step and kept its number)
 * says that batch itself moved; the scan's "just moved" rule reads only those. Null for starts, Put in stock, undos and every entry
 * before this change (no backfill: the window is 2 minutes).
 *
 * PostgreSQL only: the CHECK.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('production_batch_moves', function (Blueprint $table): void {
            $table->string('outcome', 8)->nullable()->after('kind');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE production_batch_moves ADD CONSTRAINT production_batch_moves_outcome_check CHECK (outcome IS NULL OR outcome IN ('moved', 'split', 'joined'))");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE production_batch_moves DROP CONSTRAINT production_batch_moves_outcome_check');
        }

        Schema::table('production_batch_moves', function (Blueprint $table): void {
            $table->dropColumn('outcome');
        });
    }
};
