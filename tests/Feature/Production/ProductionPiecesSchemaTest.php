<?php

use App\Enums\ProductionItemKind;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
|--------------------------------------------------------------------------
| Pieces in the production tables (INV-42-a, AC-3, ADR-0034)
|--------------------------------------------------------------------------
|
| A piece is a production_batches row with kind = piece: one unit, its own P number series and no ticket code. A batch keeps its B number
| and its 32-character code; B-0007 and P-0007 coexist. The CHECKs exist on PostgreSQL only; on SQLite the model and the factories hold
| the same rule, so the rows that need a CHECK are skipped there.
*/

it('adds the piece columns and their defaults, and lets B-0007 and P-0007 coexist (AC-3)', function () {
    $column = fn (string $table, string $name): array => collect(Schema::getColumns($table))->firstWhere('name', $name);

    expect($column('production_batches', 'kind')['nullable'])->toBeFalse()
        ->and($column('production_batches', 'ticket_code')['nullable'])->toBeTrue()
        ->and($column('production_counters', 'last_piece_number')['nullable'])->toBeFalse();

    $workshop = Workshop::factory()->create();

    [$batch, $piece] = CurrentWorkshop::run($workshop, fn (): array => [
        ProductionBatch::factory()->create(['number' => 7]),
        ProductionBatch::factory()->piece()->create(['number' => 7]),
    ]);

    expect($batch->kind)->toBe(ProductionItemKind::Batch)
        ->and($batch->label)->toBe('B-0007')
        ->and($batch->ticket_code)->toHaveLength(ProductionBatch::TICKET_CODE_LENGTH)
        ->and($piece->kind)->toBe(ProductionItemKind::Piece)
        ->and($piece->isPiece())->toBeTrue()
        ->and($piece->label)->toBe('P-0007')
        ->and($piece->units)->toBe(1)
        ->and($piece->ticket_code)->toBeNull()
        ->and(DB::table('production_batches')->where('id', $piece->id)->value('ticket_code'))->toBeNull()
        ->and(DB::table('production_batches')->where('id', $piece->id)->value('kind'))->toBe('piece');

    // The database defaults, with neither new column in the insert.
    DB::table('production_batches')->insert([
        'workshop_id' => $batch->workshop_id, 'number' => 99, 'product_id' => $batch->product_id,
        'colour_id' => $batch->colour_id, 'size_id' => $batch->size_id, 'production_cut_id' => $batch->production_cut_id,
        'units' => 1, 'status' => 'in_production', 'phase_since' => now()->toDateString(),
        'started_on' => now()->toDateString(), 'ticket_code' => ProductionBatch::newTicketCode(),
        'created_at' => now(), 'updated_at' => now(),
    ]);

    $other = Workshop::factory()->create();
    DB::table('production_counters')->insert([
        'workshop_id' => $other->id, 'last_batch_number' => 0, 'created_at' => now(), 'updated_at' => now(),
    ]);

    expect(DB::table('production_batches')->where('number', 99)->value('kind'))->toBe('batch')
        ->and(DB::table('production_counters')->where('workshop_id', $other->id)->value('last_piece_number'))->toBe(0)
        ->and(CurrentWorkshop::run($workshop, fn (): ProductionCounter => ProductionCounter::lock())->last_piece_number)->toBe(0);

    if (DB::getDriverName() === 'pgsql') {
        $check = fn (string $name): string => (string) DB::table('pg_constraint')->where('conname', $name)
            ->selectRaw('pg_get_constraintdef(oid) as definition')->value('definition');

        // An unknown kind also breaks the ticket rule, so PostgreSQL may report either one: pin the kind check's own definition instead.
        expect($check('production_batches_kind_check'))->toContain('kind')->toContain("'batch'")->toContain("'piece'")
            ->and($check('production_batches_ticket_code_check'))->toContain('ticket_code IS NOT NULL')->toContain('ticket_code IS NULL');
    }
});

it('refuses a repeated piece number and a piece that breaks the piece rules (AC-3)', function (Closure $write, string $postgres, ?string $sqlite) {
    if ($sqlite === null && DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The CHECKs are PostgreSQL-only.');
    }

    $workshop = Workshop::factory()->create();
    $batch = CurrentWorkshop::run($workshop, fn (): ProductionBatch => ProductionBatch::factory()->create());

    $insert = fn (array $override): bool => DB::table('production_batches')->insert(array_merge([
        'workshop_id' => $batch->workshop_id, 'number' => 99, 'kind' => 'piece', 'product_id' => $batch->product_id,
        'colour_id' => $batch->colour_id, 'size_id' => $batch->size_id, 'production_cut_id' => $batch->production_cut_id,
        'units' => 1, 'status' => 'in_production', 'phase_since' => now()->toDateString(),
        'started_on' => now()->toDateString(), 'ticket_code' => null,
        'created_at' => now(), 'updated_at' => now(),
    ], $override));

    expect(fn () => DB::transaction(fn () => $write($insert)))
        ->toThrow(QueryException::class, DB::getDriverName() === 'pgsql' ? $postgres : $sqlite);
})->with([
    'a second piece with the same number' => [
        fn (Closure $insert) => [$insert([]), $insert([])],
        'production_batches_workshop_id_kind_number_unique',
        'production_batches.workshop_id, production_batches.kind, production_batches.number',
    ],
    'a batch without a ticket code' => [
        fn (Closure $insert) => $insert(['kind' => 'batch']),
        'production_batches_ticket_code_check',
        null,
    ],
    'a piece with a ticket code' => [
        fn (Closure $insert) => $insert(['ticket_code' => ProductionBatch::newTicketCode()]),
        'production_batches_ticket_code_check',
        null,
    ],
]);

it('rolls the migration back and up with a batch and no pieces (AC-3)', function () {
    // SQLite's table rebuild (the ticket_code change) turns FK checks off, but it ignores that pragma inside the test's transaction. Deferring
    // enforcement to the commit lets the real migration run with its self-referential FKs intact, and weakens no assertion.
    if (DB::getDriverName() === 'sqlite') {
        DB::statement('PRAGMA defer_foreign_keys = ON');
    }

    $migration = require database_path('migrations/2026_12_09_100000_add_pieces_to_production_batches.php');

    $batch = ProductionBatch::factory()->create();
    $column = fn (string $name): array => collect(Schema::getColumns('production_batches'))->firstWhere('name', $name);
    $index = fn (string $name): bool => collect(Schema::getIndexes('production_batches'))->pluck('name')->contains($name);

    $migration->down();

    expect(Schema::hasColumn('production_batches', 'kind'))->toBeFalse()
        ->and($column('ticket_code')['nullable'])->toBeFalse()
        ->and($index('production_batches_workshop_id_number_unique'))->toBeTrue()
        ->and($index('production_batches_workshop_id_kind_number_unique'))->toBeFalse()
        ->and(Schema::hasColumn('production_counters', 'last_piece_number'))->toBeFalse()
        ->and(DB::table('production_batches')->where('id', $batch->id)->value('ticket_code'))->toBe($batch->ticket_code);

    $migration->up();

    expect(Schema::hasColumn('production_batches', 'kind'))->toBeTrue()
        ->and($column('kind')['nullable'])->toBeFalse()
        ->and($column('ticket_code')['nullable'])->toBeTrue()
        ->and($index('production_batches_workshop_id_kind_number_unique'))->toBeTrue()
        ->and($index('production_batches_workshop_id_number_unique'))->toBeFalse()
        ->and(Schema::hasColumn('production_counters', 'last_piece_number'))->toBeTrue()
        ->and(DB::table('production_batches')->where('id', $batch->id)->value('kind'))->toBe('batch')
        ->and(DB::table('production_batches')->where('id', $batch->id)->value('ticket_code'))->toBe($batch->ticket_code);
});
