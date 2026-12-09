<?php

use App\Enums\ProductionBatchStatus;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionPhase;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The Progress page's data (INV-5-f, AC-3 and AC-4)
|--------------------------------------------------------------------------
|
| `GET progress` with the card's seven batches on 30 Oct 2026: 26 units, In cutting 7 · Sewing 15 · Finishing 4. The shelf: Denim
| Jacket Indigo 2 · 0 · 3 · 1, Light wash nothing; Denim Jeans 5-pocket Indigo 0 · 5 · 2 · 0.
*/

beforeEach(function () {
    $example = progressExample($this);
    $this->user = $example['user'];
    $this->jacket = $example['jacket'];
    $this->jeans = $example['jeans'];
    $this->tote = $example['tote'];
    $this->sewing = $example['sewing'];
    $this->finishing = $example['finishing'];
    $this->batches = $example['batches'];
});

function progressPage(object $test, array $query = []): TestResponse
{
    return actingAs($test->user)->get(route('progress.index', $query))->assertOk();
}

/** The page's props with the deferred figures loaded. */
function progressProps(object $test, array $query = []): array
{
    return loadedPageProps(progressPage($test, $query));
}

/** A card's rows as [colour, size, ...by phase, in production, shelf]. */
function cardRows(array $card): array
{
    return array_map(fn (array $row): array => [$row['colour']['name'], $row['size']['label'] ?? null, ...$row['by_phase'], $row['in_production'], $row['on_shelf']], $card['rows']);
}

/** A piece of a product in a colour and size, P-0007 unless given, in `$phase` since `$since`: INV-42, ADR-0034. */
function progressPiece(Product $product, string $colour, string $size, ?ProductionPhase $phase, string $since = '2026-10-30', int $number = 7): ProductionBatch
{
    return ProductionBatch::factory()->piece()->create([
        'number' => $number,
        'product_id' => $product->id,
        'colour_id' => demoColour($colour)->id,
        'size_id' => sizeId($size, $product),
        'phase_id' => $phase?->id,
        'phase_since' => $since,
        'started_on' => '2026-10-26',
    ]);
}

it('shows the path, the tiles and a card per product, A → Z (AC-3)', function () {
    $page = progressProps($this);

    expect(data_get($page, 'path'))->toBe([
        ['phase' => 'cutting', 'name' => 'In cutting'],
        ['phase' => $this->sewing->id, 'name' => 'Sewing'],
        ['phase' => $this->finishing->id, 'name' => 'Finishing'],
    ])
        ->and(array_column(data_get($page, 'tiles'), 'units', 'name'))->toBe(['In cutting' => 7, 'Sewing' => 15, 'Finishing' => 4])
        ->and(data_get($page, 'all_units'))->toBe(26)
        ->and(data_get($page, 'total_units'))->toBe(26)
        ->and(data_get($page, 'has_batches'))->toBeTrue()
        ->and(data_get($page, 'phase_view'))->toBeNull()
        ->and(data_get($page, 'products.data.*.product.name'))->toBe(['Denim Jacket', 'Denim Jeans 5-pocket'])
        ->and(data_get($page, 'products.data.0.units'))->toBe(21)
        ->and(data_get($page, 'products.data.0.batches'))->toBe(6)
        ->and(data_get($page, 'products.data.1.units'))->toBe(5)
        ->and(data_get($page, 'products.data.1.batches'))->toBe(1);

    expect(cardRows(data_get($page, 'products.data.0')))->toBe([
        ['Indigo', null, 4, 10, 4, 18, null],
        ['Indigo', 'S', 0, 4, 0, 4, 2],
        ['Indigo', 'M', 4, 6, 4, 14, 0],
        ['Light wash', null, 3, 0, 0, 3, null],
        ['Light wash', 'L', 2, 0, 0, 2, 0],
        ['Light wash', 'XL', 1, 0, 0, 1, 0],
    ])->and(data_get($page, 'products.data.0.total'))->toBe(['by_phase' => [7, 10, 4], 'in_production' => 21]);
});

it('filters by colour and product, keeping the totals for "Showing Indigo · 23 of 26 units" (AC-3)', function () {
    $indigo = progressProps($this, ['colour' => demoColour('IND')->id]);

    expect(array_column(data_get($indigo, 'tiles'), 'units'))->toBe([4, 15, 4])
        ->and(data_get($indigo, 'all_units'))->toBe(23)
        ->and(data_get($indigo, 'total_units'))->toBe(26)
        ->and(data_get($indigo, 'products.data.0.units'))->toBe(18)
        ->and(array_column(cardRows(data_get($indigo, 'products.data.0')), 0))->toBe(['Indigo', 'Indigo', 'Indigo']);

    $jeans = progressProps($this, ['product' => $this->jeans->id]);
    expect(data_get($jeans, 'products.data.*.product.name'))->toBe(['Denim Jeans 5-pocket'])
        ->and(data_get($jeans, 'product_filter.name'))->toBe('Denim Jeans 5-pocket');

    $none = progressProps($this, ['colour' => demoColour('BLK')->id]);
    expect(data_get($none, 'products.data'))->toBe([])
        ->and(data_get($none, 'has_batches'))->toBeTrue();
});

it('shows one phase: its heading and its batches, oldest first, with the days since (AC-4)', function () {
    $page = progressProps($this, ['phase' => $this->sewing->id]);
    $view = data_get($page, 'phase_view');

    expect(data_get($page, 'products'))->toBeNull()
        ->and([$view['phase']['name'], $view['previous']['name'], $view['next']['name']])->toBe(['Sewing', 'In cutting', 'Finishing'])
        ->and([$view['units'], $view['batch_count'], $view['product_count'], $view['oldest_since']])->toBe([15, 3, 2, '2026-10-26'])
        ->and(array_map(fn (array $b): array => [$b['number'], $b['product']['name'], $b['colour']['name'], $b['size']['label'], $b['units'], $b['since'], $b['since_days'], $b['on_shelf']], $view['batches']['data']))
        ->toBe([
            ['B-0146', 'Denim Jeans 5-pocket', 'Indigo', 'S', 5, '2026-10-26', 4, 0],
            ['B-0147', 'Denim Jacket', 'Indigo', 'S', 4, '2026-10-27', 3, 2],
            ['B-0149', 'Denim Jacket', 'Indigo', 'M', 6, '2026-10-28', 2, 0],
        ])
        // INV-31: batches that are each their own start have no split, no start line and nothing to join (B-0148 is another start).
        ->and(array_map(fn (array $b): array => [$b['split_from'], $b['start_line'], $b['joins']], $view['batches']['data']))
        ->each->toBe([null, null, ['forward' => null, 'back' => null]]);

    $cutting = data_get(progressProps($this, ['phase' => 'cutting']), 'phase_view');
    expect($cutting['previous'])->toBeNull()
        ->and($cutting['batches']['data'][0]['number'])->toBe('B-0150')
        ->and($cutting['batches']['data'][0]['since'])->toBe('2026-10-25');

    expect(data_get(progressProps($this, ['phase' => $this->finishing->id]), 'phase_view.next'))->toBeNull();
});

it('reads a deleted product\'s batch, and never shows finished or undone batches or another workshop\'s', function () {
    $this->jacket->delete();
    $this->batches['B-0146']->update(['status' => ProductionBatchStatus::InStock, 'phase_id' => null]);
    CurrentWorkshop::run(Workshop::factory()->create(), fn () => ProductionBatch::factory()->count(2)->create());

    $page = progressProps($this);
    expect(data_get($page, 'total_units'))->toBe(21)
        ->and(data_get($page, 'products.data.*.product.name'))->toBe(['Denim Jacket'])
        ->and(data_get($page, 'products.data.0.product.deleted'))->toBeTrue();

    expect(data_get(progressProps($this, ['phase' => $this->finishing->id]), 'phase_view.batches.data.0.product.deleted'))->toBeTrue();
});

it('says when nothing is in production, and answers 404 for an unknown phase', function () {
    ProductionBatch::query()->update(['status' => ProductionBatchStatus::Undone, 'phase_id' => null]);

    $page = progressProps($this);
    expect(data_get($page, 'has_batches'))->toBeFalse()
        ->and(array_column(data_get($page, 'tiles'), 'units'))->toBe([0, 0, 0])
        ->and(data_get($page, 'products.data'))->toBe([]);

    actingAs($this->user)->get(route('progress.index', ['phase' => 999999]))->assertNotFound();
});

/*
| INV-42-e, AC-4: a piece is a record of its own on Progress, counted apart from the batches. The batch's figures above stay as they are.
*/

it('counts a piece apart from the batches in its phase, and shows it as a piece row (AC-4)', function () {
    $piece = progressPiece($this->jacket, 'IND', 'M', $this->sewing);

    $page = progressProps($this, ['phase' => $this->sewing->id]);
    $view = data_get($page, 'phase_view');

    expect(data_get($page, 'products'))->toBeNull()
        ->and(array_column(data_get($page, 'tiles'), 'units', 'name'))->toBe(['In cutting' => 7, 'Sewing' => 16, 'Finishing' => 4])
        ->and([$view['units'], $view['batch_count'], $view['piece_count'], $view['product_count'], $view['oldest_since']])
        ->toBe([16, 3, 1, 2, '2026-10-26']);

    $rows = $view['batches']['data'];

    expect(array_map(fn (array $row): array => [$row['number'], $row['piece'], $row['units'], $row['since']], $rows))->toBe([
        ['B-0146', false, 5, '2026-10-26'],
        ['B-0147', false, 4, '2026-10-27'],
        ['B-0149', false, 6, '2026-10-28'],
        ['P-0007', true, 1, '2026-10-30'],
    ]);

    $row = $rows[3];

    expect([$row['split_from'], $row['start_line'], $row['unit_codes'], $row['joins']])
        ->toBe([null, null, null, ['forward' => null, 'back' => null]])
        ->and([$row['id'], $row['product']['name'], $row['colour']['name'], $row['size']['label'], $row['one_size'], $row['on_shelf']])
        ->toBe([$piece->id, 'Denim Jacket', 'Indigo', 'M', false, 0]);
});

it('counts the pieces on the product cards apart from the batches (AC-4)', function () {
    progressPiece($this->jacket, 'IND', 'M', $this->sewing);
    progressPiece($this->tote, 'CAM', 'One size', null, '2026-10-30', 8);

    $page = progressProps($this);

    expect(data_get($page, 'products.data.*.product.name'))->toBe(['Denim Jacket', 'Denim Jeans 5-pocket', 'Leather Tote'])
        ->and(array_map(fn (array $card): array => [$card['units'], $card['batches'], $card['pieces']], data_get($page, 'products.data')))
        ->toBe([[22, 6, 1], [5, 1, 0], [1, 0, 1]]);
});

it('counts a piece alone, in its heading, the tiles, the products and the filters (AC-4)', function () {
    $piece = progressPiece($this->tote, 'CAM', 'One size', null);
    ProductionBatch::query()->whereKeyNot($piece->id)->update(['status' => ProductionBatchStatus::Undone, 'phase_id' => null]);

    $page = progressProps($this);
    expect(data_get($page, 'has_batches'))->toBeTrue()
        ->and(array_column(data_get($page, 'tiles'), 'units'))->toBe([1, 0, 0])
        ->and([data_get($page, 'all_units'), data_get($page, 'total_units')])->toBe([1, 1])
        ->and(data_get($page, 'products.data.*.product.name'))->toBe(['Leather Tote'])
        ->and([data_get($page, 'products.data.0.units'), data_get($page, 'products.data.0.batches'), data_get($page, 'products.data.0.pieces')])
        ->toBe([1, 0, 1]);

    // A phase holding only P-0007: "1 unit · 1 piece · 1 product", the oldest day its own.
    $cutting = data_get(progressProps($this, ['phase' => 'cutting']), 'phase_view');
    expect([$cutting['units'], $cutting['batch_count'], $cutting['piece_count'], $cutting['product_count'], $cutting['oldest_since']])
        ->toBe([1, 0, 1, 1, '2026-10-30'])
        ->and(array_map(fn (array $row): array => [$row['number'], $row['piece'], $row['units']], $cutting['batches']['data']))
        ->toBe([['P-0007', true, 1]]);

    $byProduct = progressProps($this, ['product' => $this->tote->id]);
    expect(data_get($byProduct, 'products.data.*.product.name'))->toBe(['Leather Tote'])
        ->and(data_get($byProduct, 'products.data.0.pieces'))->toBe(1);

    $byColour = progressProps($this, ['colour' => demoColour('CAM')->id]);
    expect(array_column(data_get($byColour, 'tiles'), 'units'))->toBe([1, 0, 0])
        ->and([data_get($byColour, 'all_units'), data_get($byColour, 'total_units')])->toBe([1, 1])
        ->and(data_get($byColour, 'products.data.0.product.name'))->toBe('Leather Tote')
        ->and(data_get($byColour, 'products.data.0.pieces'))->toBe(1);
});

it('paginates 25 rows a page with a piece mixed in, in phase_since then id order (AC-4)', function () {
    $quality = ProductionPhase::factory()->create(['name' => 'Quality check', 'position' => 3]);
    progressPiece($this->jacket, 'IND', 'M', $quality, '2026-10-29');

    ProductionBatch::factory()->count(25)->create([
        'product_id' => $this->jacket->id,
        'phase_id' => $quality->id,
        'phase_since' => '2026-10-30',
        'units' => 1,
    ]);

    $page = progressProps($this, ['phase' => $quality->id]);

    expect(data_get($page, 'phase_view.batches.data'))->toHaveCount(25)
        ->and(data_get($page, 'phase_view.batches.meta.total'))->toBe(26)
        ->and(array_column(data_get($page, 'phase_view.batches.data'), 'number'))
        ->toBe(['P-0007', ...array_map(static fn (int $number): string => ProductionBatch::labelOf($number), range(155, 178))])
        ->and([data_get($page, 'phase_view.batches.data.0.piece'), data_get($page, 'phase_view.batches.data.1.piece')])->toBe([true, false]);

    $second = progressProps($this, ['phase' => $quality->id, 'page' => 2]);
    expect(array_column(data_get($second, 'phase_view.batches.data'), 'number'))->toBe(['B-0179'])
        ->and(data_get($second, 'phase_view.batches.data.0.piece'))->toBeFalse();
});

it('carries the piece flag and counts in its props (AC-4)', function () {
    progressPiece($this->jacket, 'IND', 'M', $this->sewing);

    actingAs($this->user)->get(route('progress.index', ['phase' => $this->sewing->id]))
        ->assertOk()
        ->assertInertia(function (Assert $page): void {
            $page->component('progress/index')
                ->loadDeferredProps(fn (Assert $loaded) => $loaded
                    ->has('phase_view.batches.data', 4)
                    ->where('phase_view.piece_count', 1)
                    ->where('phase_view.batch_count', 3)
                    ->where('phase_view.batches.data.3.piece', true)
                    ->where('phase_view.batches.data.0.piece', false));
        });

    actingAs($this->user)->get(route('progress.index'))
        ->assertOk()
        ->assertInertia(function (Assert $page): void {
            $page->component('progress/index')
                ->loadDeferredProps(fn (Assert $loaded) => $loaded
                    ->has('products.data', 2)
                    ->where('products.data.0.pieces', 1)
                    ->where('products.data.1.pieces', 0));
        });
});

it('keeps its queries flat for 10 cards and 25 rows', function () {
    $few = countQueries(fn () => progressProps($this));
    ProductionBatch::factory()->count(12)->create();
    $many = countQueries(fn () => progressProps($this));

    expect($many)->toBeLessThanOrEqual($few + 2);

    $few = countQueries(fn () => progressProps($this, ['phase' => 'cutting']));
    ProductionBatch::factory()->count(20)->create();
    expect(countQueries(fn () => progressProps($this, ['phase' => 'cutting'])))->toBeLessThanOrEqual($few + 2);
});

it('sends a guest to the login page', function () {
    $this->get(route('progress.index'))->assertRedirect(route('login'));
});
