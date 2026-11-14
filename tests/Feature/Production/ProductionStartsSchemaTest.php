<?php

use App\Models\ProductionBatch;
use App\Models\ProductionPhase;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Starts and joined batches in the database (INV-31-a, ADR-0030)
|--------------------------------------------------------------------------
|
| Every batch knows its start: itself for a batch made by Start batch, its parent's start for a split. The migration gives the batches
| already there theirs. A batch can be `joined` into another; nothing writes that before INV-31-b.
*/

it('gives the batches already there their start by following the splits, and a batch that was never split is its own start', function () {
    $b1 = ProductionBatch::factory()->create();
    $b2 = ProductionBatch::factory()->create(['product_id' => $b1->product_id, 'split_from_id' => $b1->id]);
    $b3 = ProductionBatch::factory()->create(['product_id' => $b1->product_id, 'split_from_id' => $b2->id]);
    $alone = ProductionBatch::factory()->create();

    // The shape before the migration: no start on any batch. The migration's own backfill step runs on it (it is a public method of the
    // migration, because `up()` also changes the schema, which RefreshDatabase has already done).
    DB::table('production_batches')->update(['start_id' => null]);

    (require database_path('migrations/2026_11_14_100000_add_starts_and_joins_to_production_batches.php'))->backfillStarts();

    expect(DB::table('production_batches')->orderBy('id')->pluck('start_id', 'id')->all())
        ->toBe([$b1->id => $b1->id, $b2->id => $b1->id, $b3->id => $b1->id, $alone->id => $alone->id]);
});

it('makes a batch its own start, and a split takes its parent\'s start', function () {
    $user = prepareDemo($this);
    ['jacket' => $jacket] = restockCatalogue();
    $sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);

    actingAs($user)
        ->post(route('progress.batches.store'), ['product_id' => $jacket->id, 'units' => restockLine($jacket, ['Indigo' => ['M' => 6, 'L' => 10]])['units']])
        ->assertSessionHasNoErrors();

    $started = ProductionBatch::query()->orderBy('number')->get();
    expect($started)->toHaveCount(2)
        ->and($started->every(fn (ProductionBatch $batch): bool => $batch->start_id === $batch->id && $batch->joined_into_id === null))->toBeTrue();

    // Part of the first batch moves on: the new batch is split from it and belongs to its start.
    actingAs($user)
        ->post(route('progress.batches.moves.store', $started[0]), ['from_phase' => 'cutting', 'to_phase' => $sewing->id, 'units' => 2])
        ->assertSessionHasNoErrors();

    $split = ProductionBatch::query()->where('split_from_id', $started[0]->id)->sole();
    expect($split->start_id)->toBe($started[0]->id)
        ->and($split->start->is($started[0]))->toBeTrue()
        ->and($started[1]->fresh()->start_id)->toBe($started[1]->id);
});

it('keeps a start and a joined batch in the batch\'s workshop, and knows the status joined', function (Closure $write, ?string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The composite keys and CHECKs are PostgreSQL-only.');
    }

    [$mine, $other] = [Workshop::factory()->create(), Workshop::factory()->create()];
    $batch = CurrentWorkshop::run($mine, fn (): ProductionBatch => ProductionBatch::factory()->create());
    $theirs = CurrentWorkshop::run($other, fn (): ProductionBatch => ProductionBatch::factory()->create());

    $insert = fn (array $override): bool => DB::table('production_batches')->insert(array_merge([
        'workshop_id' => $batch->workshop_id, 'number' => 99, 'product_id' => $batch->product_id, 'colour_id' => $batch->colour_id,
        'size_id' => $batch->size_id, 'production_cut_id' => $batch->production_cut_id, 'units' => 5, 'status' => 'in_production',
        'phase_since' => now()->toDateString(), 'started_on' => now()->toDateString(), 'created_at' => now(), 'updated_at' => now(),
        'ticket_code' => ProductionBatch::newTicketCode(),
    ], $override));

    $attempt = fn () => DB::transaction(fn () => $write($insert, $batch, $theirs));

    $constraint === null ? expect($attempt())->toBeTrue() : expect($attempt)->toThrow(QueryException::class, $constraint);
})->with([
    'a start of another workshop' => [
        fn (Closure $insert, ProductionBatch $batch, ProductionBatch $theirs) => $insert(['start_id' => $theirs->id]),
        'production_batches_workshop_start_foreign',
    ],
    'a joined batch of another workshop' => [
        fn (Closure $insert, ProductionBatch $batch, ProductionBatch $theirs) => $insert(['status' => 'joined', 'joined_into_id' => $theirs->id]),
        'production_batches_workshop_joined_into_foreign',
    ],
    'an unknown status' => [
        fn (Closure $insert) => $insert(['status' => 'merged']),
        'production_batches_status_check',
    ],
    'the status joined, into a batch of its own start' => [
        fn (Closure $insert, ProductionBatch $batch) => $insert(['status' => 'joined', 'start_id' => $batch->start_id, 'joined_into_id' => $batch->id]),
        null,
    ],
]);
