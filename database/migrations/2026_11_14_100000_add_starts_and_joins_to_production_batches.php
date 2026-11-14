<?php

declare(strict_types=1);

use App\Models\ProductionBatch;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-31-a (ADR-0030): starts and joined batches.
 *
 * - `production_batches.start_id`: the first batch of the batch's start (itself for a batch made by Start batch, the parent's start for a
 *   split). A row's own id is only known after its insert, so the column stays nullable in the database; the model sets it when the
 *   batch is created ({@see ProductionBatch}). The batches already there get theirs here.
 * - `production_batches.joined_into_id`: the batch the units of a `joined` batch were added to.
 * - Status `joined`. Nothing writes it before INV-31-b.
 *
 * PostgreSQL only: composite keys so neither column points at another workshop's batch, and the wider status CHECK.
 */
return new class extends Migration
{
    private const STATUS_CHECK = 'production_batches_status_check';

    public function up(): void
    {
        Schema::table('production_batches', function (Blueprint $table): void {
            $table->foreignId('start_id')->nullable()->after('split_from_id')->constrained('production_batches')->restrictOnDelete();
            $table->foreignId('joined_into_id')->nullable()->after('start_id')->constrained('production_batches')->restrictOnDelete();
        });

        $this->backfillStarts();

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->index(['workshop_id', 'start_id', 'status', 'phase_id'], 'production_batches_start_lookup_index');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE production_batches ADD CONSTRAINT production_batches_workshop_start_foreign FOREIGN KEY (workshop_id, start_id) REFERENCES production_batches (workshop_id, id)');
            DB::statement('ALTER TABLE production_batches ADD CONSTRAINT production_batches_workshop_joined_into_foreign FOREIGN KEY (workshop_id, joined_into_id) REFERENCES production_batches (workshop_id, id)');
            $this->statusCheck("'in_production', 'in_stock', 'undone', 'joined'");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE production_batches DROP CONSTRAINT production_batches_workshop_joined_into_foreign');
            DB::statement('ALTER TABLE production_batches DROP CONSTRAINT production_batches_workshop_start_foreign');
            $this->statusCheck("'in_production', 'in_stock', 'undone'");
        }

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->dropIndex('production_batches_start_lookup_index');
            $table->dropConstrainedForeignId('joined_into_id');
            $table->dropConstrainedForeignId('start_id');
        });
    }

    /**
     * Every batch without a start gets one: a batch that wasn't split from another is its own start, a split takes its parent's. Parents
     * are older than their splits, so one pass per level of splits settles the lot. Plain SQL, so no workshop scope is involved.
     */
    public function backfillStarts(): void
    {
        DB::update('UPDATE production_batches SET start_id = id WHERE start_id IS NULL AND split_from_id IS NULL');

        do {
            $settled = DB::update(
                'UPDATE production_batches SET start_id = (SELECT parent.start_id FROM production_batches parent WHERE parent.id = production_batches.split_from_id)'
                .' WHERE start_id IS NULL AND split_from_id IN (SELECT settled.id FROM production_batches settled WHERE settled.start_id IS NOT NULL)'
            );
        } while ($settled > 0);
    }

    private function statusCheck(string $values): void
    {
        DB::statement('ALTER TABLE production_batches DROP CONSTRAINT '.self::STATUS_CHECK);
        DB::statement('ALTER TABLE production_batches ADD CONSTRAINT '.self::STATUS_CHECK." CHECK (status IN ({$values}))");
    }
};
