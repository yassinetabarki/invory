<?php

use App\Models\ProductionBatch;
use App\Models\ProductionUnit;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/*
|--------------------------------------------------------------------------
| Unit codes in the database (INV-17-a, ADR-0031)
|--------------------------------------------------------------------------
|
| Nothing writes a unit before INV-17-b; this proves the table keeps its rules and the label of a unit is the start's and its own number.
*/

it('names a unit by its start\'s number and its own, on two digits, or three for every unit of a start begun with 100 units or more', function (int $start, int $number, int $started, string $label) {
    expect(ProductionUnit::labelFor($start, $number, $started))->toBe($label);
})->with([
    'two digits' => [147, 3, 10, 'B-0147-03'],
    'two digits, two-digit number' => [147, 11, 10, 'B-0147-11'],
    'three digits, a start of 130' => [158, 1, 130, 'B-0158-001'],
    'three digits, the 112th of it' => [158, 112, 130, 'B-0158-112'],
    'a start number past four digits' => [10000, 7, 10, 'B-10000-07'],
    'a number past the width shows all its digits' => [147, 100, 10, 'B-0147-100'],
]);

it('makes a unit of its batch\'s start and workshop, with a secret code of its own', function () {
    $batch = ProductionBatch::factory()->create();

    $first = ProductionUnit::factory()->create(['production_batch_id' => $batch->id]);
    $second = ProductionUnit::factory()->create(['production_batch_id' => $batch->id]);

    expect($first->start_id)->toBe($batch->start_id)
        ->and($first->workshop_id)->toBe($batch->workshop_id)
        ->and([$first->number, $second->number])->toBe([1, 2])
        ->and($first->code)->toHaveLength(24)->not->toBe($second->code)
        ->and($first->toArray())->not->toHaveKey('code')
        ->and($batch->codedUnits()->count())->toBe(2)
        ->and($first->start->is($batch))->toBeTrue();
});

it('keeps a unit number once per start, a unit in its batch\'s workshop, and knows only its two statuses and two label sizes', function (Closure $write, string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The composite keys and CHECKs are PostgreSQL-only.');
    }

    [$mine, $other] = [Workshop::factory()->create(), Workshop::factory()->create()];
    $batch = CurrentWorkshop::run($mine, fn (): ProductionBatch => ProductionBatch::factory()->create());
    $theirs = CurrentWorkshop::run($other, fn (): ProductionBatch => ProductionBatch::factory()->create());
    CurrentWorkshop::run($mine, fn () => ProductionUnit::factory()->create(['production_batch_id' => $batch->id, 'number' => 3]));

    $insert = fn (array $override): bool => DB::table('production_units')->insert(array_merge([
        'workshop_id' => $batch->workshop_id, 'start_id' => $batch->start_id, 'number' => 4, 'production_batch_id' => $batch->id,
        'code' => ProductionUnit::newCode(), 'status' => 'in_production', 'created_at' => now(), 'updated_at' => now(),
    ], $override));

    expect(fn () => DB::transaction(fn () => $write($insert, $batch, $theirs)))->toThrow(QueryException::class, $constraint);
})->with([
    'a second unit 3 of one start' => [
        fn (Closure $insert) => $insert(['number' => 3]),
        'production_units_start_id_number_unique',
    ],
    'a unit held by a batch of another workshop' => [
        fn (Closure $insert, ProductionBatch $batch, ProductionBatch $theirs) => $insert(['production_batch_id' => $theirs->id]),
        'production_units_workshop_batch_foreign',
    ],
    'an unknown status' => [
        fn (Closure $insert) => $insert(['status' => 'lost']),
        'production_units_status_check',
    ],
    'an unknown unit label size' => [
        fn () => DB::table('workshop_label_settings')->insert([
            'workshop_id' => Workshop::factory()->create()->id, 'unit_label_size' => 'label_99x99', 'created_at' => now(), 'updated_at' => now(),
        ]),
        'workshop_label_settings_unit_label_size_check',
    ],
]);
