<?php

use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionItemKind;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;

/*
|--------------------------------------------------------------------------
| A piece's label, and the batch it is not (INV-42-a, AC-3, AC-4, ADR-0034)
|--------------------------------------------------------------------------
|
| A batch keeps B-0147 and its 32-character work ticket; a piece is P-0007, its own number series, and has no ticket at all. The
| factory's `piece()` state is what the later steps start from: one unit, In cutting, its own start, the next P number.
*/

it('labels a piece P-0007, padded like the batches (AC-4)', function (int $number, string $batchLabel, string $pieceLabel) {
    $batch = ProductionBatch::factory()->create(['number' => $number]);
    $piece = ProductionBatch::factory()->piece()->create(['number' => $number]);

    expect($batch->label)->toBe($batchLabel)
        ->and($piece->label)->toBe($pieceLabel);
})->with([
    [147, 'B-0147', 'P-0147'],
    [7, 'B-0007', 'P-0007'],
    [10000, 'B-10000', 'P-10000'],
]);

it('gives a batch its work ticket, a piece none, and the piece factory one unit In cutting, its own start and the next P number (AC-3)', function () {
    $workshop = Workshop::factory()->create();

    [$batch, $first, $second] = CurrentWorkshop::run($workshop, fn (): array => [
        ProductionBatch::factory()->create(),
        ProductionBatch::factory()->piece()->create(),
        ProductionBatch::factory()->piece()->create(),
    ]);

    expect($batch->kind)->toBe(ProductionItemKind::Batch)
        ->and($batch->isPiece())->toBeFalse()
        ->and($batch->ticket_code)->toHaveLength(ProductionBatch::TICKET_CODE_LENGTH)
        ->and($first->kind)->toBe(ProductionItemKind::Piece)
        ->and($first->isPiece())->toBeTrue()
        ->and($first->ticket_code)->toBeNull()
        ->and($first->number)->toBe(1)
        ->and($first->label)->toBe('P-0001')
        ->and($first->units)->toBe(1)
        ->and($first->cut->units)->toBe(1)
        ->and($first->status)->toBe(ProductionBatchStatus::InProduction)
        ->and($first->isInCutting())->toBeTrue()
        ->and($first->start_id)->toBe($first->id)
        ->and($second->number)->toBe(2)
        ->and($second->label)->toBe('P-0002')
        ->and(CurrentWorkshop::run($workshop, fn (): ProductionCounter => ProductionCounter::lock())->last_piece_number)->toBe(2);
});
