<?php

use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionUnit;
use App\Models\Workshop;
use App\Services\Production\TicketQr;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The unit labels and their QR link (INV-17-d, AC-2)
|--------------------------------------------------------------------------
|
| `GET progress/unit-labels` renders the page that prints the labels of coded units: whole batches (`batches[]`) or the positions
| from–to of one batch. A label names the unit, the product, the colour and the size, and holds a QR code of the unit's secret link
| `/scan/u/<code>`. AC-1's start: Indigo M 6 and Indigo L 10, started with the tick, is B-0001 and B-0002 here.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();

    actingAs($this->user)
        ->post(route('progress.batches.store'), [
            'product_id' => $this->jacket->id,
            'units' => restockLine($this->jacket, ['Indigo' => ['M' => 6, 'L' => 10]])['units'],
            'unit_labels' => true,
        ])
        ->assertSessionHasNoErrors();

    $this->m = ProductionBatch::query()->where('number', 1)->sole();
    $this->l = ProductionBatch::query()->where('number', 2)->sole();
});

/** @param  array<string, mixed>  $query */
function unitLabels(object $test, array $query)
{
    return actingAs($test->user)->get(route('progress.unit-labels', $query));
}

it('prints a label per coded unit in code order, batch by batch, with no price, client or SKU, and a short QR link', function () {
    URL::forceRootUrl('https://invory.example.com');
    URL::forceScheme('https');
    $uncoded = ProductionBatch::factory()->create(['number' => 3, 'units' => 5, 'product_id' => $this->jacket->id]);
    $secrets = ProductionUnit::query()->pluck('code')->all();
    $expected = [...array_map(fn (int $n): string => sprintf('B-0001-%02d', $n), range(1, 6)), ...array_map(fn (int $n): string => sprintf('B-0002-%02d', $n), range(1, 10))];

    unitLabels($this, ['batches' => [$this->m->id, $this->l->id, $uncoded->id]])->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('progress/unit-labels')
        ->where('size', 'a4_24')
        ->has('labels', 16)
        ->where('labels', function (mixed $rows) use ($expected, $secrets): bool {
            $labels = collect($rows);

            return $labels->pluck('code')->all() === $expected
                && $labels->every(fn (array $label): bool => array_keys($label) === ['code', 'product', 'variant', 'qr'])
                && $labels->every(fn (array $label): bool => $label['product'] === 'Denim Jacket')
                && $labels->take(6)->every(fn (array $label): bool => $label['variant'] === 'Indigo · M')
                && $labels->skip(6)->every(fn (array $label): bool => $label['variant'] === 'Indigo · L')
                // The secret is only inside the QR link; the page never gets it as text.
                && collect($secrets)->every(fn (string $secret): bool => ! str_contains((string) json_encode(collect($rows)->all()), $secret))
                && $labels->every(fn (array $label): bool => $label['qr']['size'] <= 45);
        }));

    // The QR holds the unit's link, and a link of 58 characters still encodes in 33 modules plus the quiet zone (41).
    $unit = $this->m->codedUnits()->where('number', 1)->sole();
    $link = 'https://invory.example.com/scan/u/'.$unit->code;
    expect(app(TicketQr::class)->unitLink($unit))->toBe($link)
        ->and(app(TicketQr::class)->encode($link)['size'])->toBe(41);
    unitLabels($this, ['batches' => [$this->m->id]])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels.0.qr', app(TicketQr::class)->ofUnit($unit)));

    // The order asked for is the order printed.
    unitLabels($this, ['batches' => [$this->l->id, $this->m->id]])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels.0.code', 'B-0002-01')->where('labels.10.code', 'B-0001-01'));

    // A range prints the coded units at those positions only: 9 to 12 of a batch of 10 coded units is two labels.
    unitLabels($this, ['batch' => $this->l->id, 'from' => 3, 'to' => 5])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels', fn (mixed $rows): bool => array_column(collect($rows)->all(), 'code') === ['B-0002-03', 'B-0002-04', 'B-0002-05']));
    unitLabels($this, ['batch' => $this->l->id, 'from' => 9, 'to' => 12])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels', fn (mixed $rows): bool => array_column(collect($rows)->all(), 'code') === ['B-0002-09', 'B-0002-10']));

    // Units put in stock leave the sheet (they keep pointing at their batch): with the two lowest of the L batch in stock, both shapes
    // print only the units still in production, and positions count over those.
    $this->l->codedUnits()->whereIn('number', [1, 2])->update(['status' => ProductionUnitStatus::InStock->value]);
    unitLabels($this, ['batches' => [$this->l->id]])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels', fn (mixed $rows): bool => array_column(collect($rows)->all(), 'code') === array_map(fn (int $n): string => sprintf('B-0002-%02d', $n), range(3, 10))));
    unitLabels($this, ['batch' => $this->l->id, 'from' => 1, 'to' => 2])->assertInertia(fn (AssertableInertia $page) => $page
        ->where('labels', fn (mixed $rows): bool => array_column(collect($rows)->all(), 'code') === ['B-0002-03', 'B-0002-04']));

    // Refused: neither shape, both shapes, a range of more than 100, and another workshop's or a missing batch (404).
    unitLabels($this, [])->assertSessionHasErrors('batches');
    unitLabels($this, ['batches' => [$this->m->id], 'batch' => $this->l->id, 'from' => 1, 'to' => 2])->assertSessionHasErrors('batches');
    unitLabels($this, ['batch' => $this->l->id, 'from' => 1, 'to' => 101])->assertSessionHasErrors('to');
    unitLabels($this, ['batches' => range(1, 51)])->assertSessionHasErrors('batches');

    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), fn (): ProductionBatch => ProductionBatch::factory()->create());
    unitLabels($this, ['batches' => [$this->m->id, $theirs->id]])->assertNotFound();
    unitLabels($this, ['batch' => $theirs->id, 'from' => 1, 'to' => 2])->assertNotFound();
    unitLabels($this, ['batches' => [999999]])->assertNotFound();

    auth()->logout();
    $this->get(route('progress.unit-labels', ['batches' => [$this->m->id]]))->assertRedirect(route('login'));
});

it('refuses a piece: it has no unit labels (AC-4)', function () {
    $piece = ProductionBatch::factory()->piece()->create([
        'number' => 7, 'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['M' => 0])),
    ]);

    unitLabels($this, ['batches' => [$piece->id]])->assertNotFound();
    unitLabels($this, ['batches' => [$this->m->id, $piece->id]])->assertNotFound();
    unitLabels($this, ['batch' => $piece->id, 'from' => 1, 'to' => 1])->assertNotFound();

    // The batch path is unchanged.
    unitLabels($this, ['batches' => [$this->m->id]])->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->has('labels', 6));
});

it('sends a guest who scans a unit label to sign in and straight back to it, and a malformed code is a 404', function () {
    $code = $this->m->codedUnits()->where('number', 1)->sole()->code;
    auth()->logout();

    $this->get(route('scan.unit', $code))->assertRedirect(route('login'));
    $this->post(route('login.store'), ['email' => $this->user->email, 'password' => 'password'])
        ->assertRedirect(route('scan.unit', $code));

    actingAs($this->user)->get(route('scan.unit', $code))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('scan/index')->where('confirm.kind', 'unit')->where('refusal', null));

    foreach (['short', str_repeat('a', 25), str_repeat('a', 23).'-'] as $malformed) {
        actingAs($this->user)->get('/scan/u/'.$malformed)->assertNotFound();
    }
});
