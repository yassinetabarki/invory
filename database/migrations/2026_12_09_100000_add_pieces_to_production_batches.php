<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * INV-42-a (ADR-0034): a piece beside the batches.
 *
 * - `production_batches.kind`: `batch` (every row already there) or `piece`, one production record in one table. String(8), not null,
 *   default `batch`; PostgreSQL also refuses any other value.
 * - `production_batches.ticket_code` becomes nullable: a piece has no work ticket. PostgreSQL checks the pair: a batch has a code and a
 *   piece has none.
 * - The unique `(workshop_id, number)` becomes `(workshop_id, kind, number)`: B-0007 and P-0007 coexist and neither series is reused.
 * - `production_counters.last_piece_number`: the piece number series, next to `last_batch_number`; 0 before the first piece.
 *
 * A database holding pieces cannot roll back without a clash: the old unique `(workshop_id, number)` would meet a B and a P with the same
 * number, and making `ticket_code` not null would meet the pieces' null codes. `down()` is therefore a dev-only path (ADR-0034).
 */
return new class extends Migration
{
    private const UNIQUE = 'production_batches_workshop_id_kind_number_unique';

    private const OLD_UNIQUE = 'production_batches_workshop_id_number_unique';

    public function up(): void
    {
        Schema::table('production_batches', function (Blueprint $table): void {
            $table->string('kind', 8)->default('batch')->after('number');
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->string('ticket_code', 32)->nullable()->change();
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->dropUnique(self::OLD_UNIQUE);
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->unique(['workshop_id', 'kind', 'number'], self::UNIQUE);
        });

        Schema::table('production_counters', function (Blueprint $table): void {
            $table->unsignedInteger('last_piece_number')->default(0)->after('last_batch_number');
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE production_batches ADD CONSTRAINT production_batches_kind_check CHECK (kind IN ('batch', 'piece'))");
            DB::statement('ALTER TABLE production_batches ADD CONSTRAINT production_batches_ticket_code_check CHECK ((kind = \'batch\' AND ticket_code IS NOT NULL) OR (kind = \'piece\' AND ticket_code IS NULL))');
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE production_batches DROP CONSTRAINT production_batches_ticket_code_check');
            DB::statement('ALTER TABLE production_batches DROP CONSTRAINT production_batches_kind_check');
        }

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->dropUnique(self::UNIQUE);
        });

        // Fails on a database that holds pieces (a B and a P with the same number): dev-only, ADR-0034.
        Schema::table('production_batches', function (Blueprint $table): void {
            $table->unique(['workshop_id', 'number'], self::OLD_UNIQUE);
        });

        // And on a database that holds pieces (their ticket code is null): dev-only, ADR-0034.
        Schema::table('production_batches', function (Blueprint $table): void {
            $table->string('ticket_code', 32)->change();
        });

        Schema::table('production_batches', function (Blueprint $table): void {
            $table->dropColumn('kind');
        });

        Schema::table('production_counters', function (Blueprint $table): void {
            $table->dropColumn('last_piece_number');
        });
    }
};
