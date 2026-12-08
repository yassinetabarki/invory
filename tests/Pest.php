<?php

use App\Actions\Products\CreateProduct;
use App\Models\Client;
use App\Models\Colour;
use App\Models\Material;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionPhase;
use App\Models\ProductSizeStock;
use App\Models\Sale;
use App\Models\Size;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\Workshop;
use App\Services\Products\ProductSizes;
use App\Services\Workshops\CurrentWorkshop;
use Carbon\CarbonImmutable;
use Database\Factories\OrderLineSizeFactory;
use Database\Seeders\DemoCatalogSeeder;
use Database\Seeders\DemoSalesSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Vite;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    // Feature tests assert Inertia props, not assets: a stale local Vite manifest (public/build) must not fail them.
    ->beforeEach(fn () => $this->withoutVite())
    ->in('Feature');

// Browser tests (S-08, `composer test:browser`, not part of `composer test`): the plugin serves the app inside the test
// process, so the throwaway database of RefreshDatabase is the one the browser sees. No withoutVite(): the pages load the
// built assets of `npm run build`; the hot file points nowhere, so a running `composer dev` (public/hot) can't hijack them.
pest()->browser()->inChrome()->timeout(10000);

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->beforeEach(fn () => Vite::useHotFile(storage_path('framework/testing/no-vite-hot')))
    ->in('Browser');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/** Queries of the shared `reference` once-prop on a full load (units, material categories, product categories). A client that already holds it skips them. */
const REFERENCE_QUERIES = 3;

/*
 * Query budget: `expect(fn () => $this->get($url))->toRunAtMostQueries(10)` runs the closure and fails when it runs more SQL
 * queries than the budget (every query counts, including those of the session, the policies and the Resources).
 */
expect()->extend('toRunAtMostQueries', function (int $budget) {
    $queries = queryLog($this->value);

    expect(count($queries))->toBeLessThanOrEqual(
        $budget,
        'Query budget of '.$budget.' exceeded ('.count($queries).' queries): '.PHP_EOL.implode(PHP_EOL, $queries),
    );

    return $this;
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

function something()
{
    // ..
}

/**
 * A valid Store/UpdateMaterialRequest payload (decimals as strings), with optional overrides.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function validMaterialPayload(array $overrides = []): array
{
    return [
        'sku' => 'FAB-DEN-001',
        'name' => 'Denim 12oz Indigo',
        'category' => 'fabric',
        'unit' => 'm',
        'unit_cost' => '8.5',
        'quantity_on_hand' => '250',
        'reorder_level' => '50',
        'supplier_name' => 'Candiani',
        'supplier_reference' => 'CD-1200',
        'color' => 'Indigo',
        'composition' => '98% cotton, 2% elastane',
        'notes' => 'Pre-washed',
        ...$overrides,
    ];
}

/**
 * The exact keys of the `Material` type in resources/js/types/domain.ts.
 *
 * @return list<string>
 */
function materialContractKeys(): array
{
    return [
        'id', 'sku', 'name', 'category', 'category_label', 'unit', 'unit_label', 'unit_cost',
        'quantity_on_hand', 'reorder_level', 'stock_value', 'stock_status', 'stock_mode', 'cost_mode', 'colours',
        'unit_cost_range', 'stock_callout', 'colours_restock_summary', 'restock_colours', 'supplier_name',
        'supplier_reference', 'color', 'composition', 'notes', 'photo_url', 'used_in_count', 'created_at', 'updated_at',
    ];
}

/*
|--------------------------------------------------------------------------
| Demo-data helpers
|--------------------------------------------------------------------------
|
| The demo-data tests run with the clock frozen at 2026-10-08 12:00 and the 12 DemoCatalogSeeder materials in the
| database, so every "Expected" value of docs/plans/phase-2-ui-first-preview.md can be asserted exactly.
|
*/

/** The instant the demo sales (`DemoSalesSeeder`, dated relative to it) and the plan's "Expected" tables are relative to. */
const DEMO_NOW = '2026-10-08 12:00:00';

/**
 * Freeze the clock at DEMO_NOW, seed the 12 demo materials, the 7 demo products and the 60 demo sales (relative to the frozen
 * today) and return a verified user.
 * Call it from a `beforeEach` of a test file that needs the demo data: `beforeEach(fn () => $this->user = prepareDemo($this));`.
 */
function prepareDemo(TestCase $test): User
{
    $test->travelTo(CarbonImmutable::parse(DEMO_NOW));
    $test->seed(DemoCatalogSeeder::class);
    $test->seed(DemoSalesSeeder::class);

    return User::factory()->create();
}

/** One of the 20 default colours of the current workshop, by code ('WHT' is White, the first). */
function demoColour(string $code): Colour
{
    return Colour::query()->where('code', $code)->firstOrFail();
}

/** The seeded (or factory-made) material with this SKU. */
function demoMaterial(string $sku): Material
{
    return Material::query()->where('sku', $sku)->firstOrFail();
}

/**
 * One Inertia prop of a page response by dot path, with `*` wildcards (`products.data.*.name` is the list of names).
 * AssertableInertia's own `where()` has no wildcards, so use this to compare whole columns of a list.
 *
 * @param  TestResponse<Response>  $response
 */
function pageProp(TestResponse $response, string $path): mixed
{
    return data_get($response->inertiaProps(), $path);
}

/**
 * The page props once every deferred group has loaded: the first response merged with the deferred request(s), as the client ends up with them.
 *
 * @param  TestResponse<Response>  $response
 * @return array<string, mixed>
 */
function loadedPageProps(TestResponse $response): array
{
    $deferred = [];

    // A plain closure, not an arrow function: an arrow function captures `$deferred` by value.
    $response->assertInertia(function (AssertableInertia $page) use (&$deferred) {
        $page->loadDeferredProps(function (AssertableInertia $reloaded) use (&$deferred) {
            $deferred = $reloaded->toArray()['props'];
        });
    });

    return [...$response->inertiaProps(), ...$deferred];
}

/**
 * Like pageProp(), on loadedPageProps(): a prop that arrives deferred, by dot path (supports `a.*.b` via data_get).
 *
 * @param  TestResponse<Response>  $response
 */
function loadedPageProp(TestResponse $response, string $path): mixed
{
    return data_get(loadedPageProps($response), $path);
}

/**
 * The SKU of each demo product by the number the plan and the fixtures give it (1 = Denim Jacket ... 7 = Leather Belt).
 * Database ids are not those numbers (a PostgreSQL sequence never goes back), so tests resolve them with `pid()`.
 */
const DEMO_PRODUCT_SKUS = [1 => 'PRD-JKT-001', 2 => 'PRD-TSH-002', 3 => 'PRD-SNK-003', 4 => 'PRD-TOT-004', 5 => 'PRD-JNS-005', 6 => 'PRD-JKT-006', 7 => 'PRD-BLT-007'];

/** The product (non-deleted) with this SKU: the one `DemoProductsSeeder` created, or one a test made. */
function demoProduct(string $sku): Product
{
    return Product::query()->where('sku', $sku)->firstOrFail();
}

/** The database id of the demo product with this number (1 = Denim Jacket ... 7 = Leather Belt). */
function pid(int $number): int
{
    return demoProduct(DEMO_PRODUCT_SKUS[$number])->id;
}

/**
 * The database id of the demo sale with this number (1 to 60, the order of DemoSalesSeeder::SALES; the oldest is 1). Assumes the
 * demo sales are the only ones: ids are not those numbers (a PostgreSQL sequence never goes back).
 */
function demoSaleId(int $number): int
{
    return (int) Sale::query()->orderBy('id')->offset($number - 1)->value('id');
}

/** An id no product has, however many a long test run created (the id of a PostgreSQL sequence only grows). */
const NO_SUCH_ID = 900000000;

/**
 * A valid Store/UpdateProductRequest payload: the Denim Jacket composition on the seeded materials, with overrides.
 * Needs the seeded materials (`prepareDemo()`); the SKU is new, so it also passes the create rules.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function validProductPayload(array $overrides = []): array
{
    return [
        'sku' => 'PRD-NEW-100',
        'name' => 'Indigo Work Shirt',
        'category' => 'apparel',
        'status' => 'draft',
        'description' => 'A new shirt.',
        'labor_cost' => '8.5',
        'overhead_cost' => '2',
        'selling_price' => '59.9',
        'colours' => [demoColour('WHT')->id],
        'components' => [
            ['material_id' => demoMaterial('MAT-DEN-012')->id, 'quantity' => '1.6', 'waste_percent' => '8', 'notes' => 'Body'],
            ['material_id' => demoMaterial('MAT-THR-PES')->id, 'quantity' => '90', 'waste_percent' => '5', 'notes' => 'Seams'],
        ],
        ...$overrides,
        'sizes' => $overrides['sizes'] ?? validProductPayloadSizes($overrides['sku'] ?? 'PRD-NEW-100', $overrides['category'] ?? 'apparel'),
    ];
}

/**
 * The `sizes` of a valid product payload (INV-18-h: required on Add and Edit): the product's own sizes when the SKU is a product of the
 * current workshop (Edit keeps them), else what the category suggests there (Add).
 *
 * @return list<int>
 */
function validProductPayloadSizes(mixed $sku, mixed $category): array
{
    $sku = is_string($sku) ? $sku : 'PRD-NEW-100';
    $category = is_string($category) ? $category : 'apparel';
    $product = Product::query()->where('sku', $sku)->first();

    if ($product !== null) {
        return array_values(sizesOf($product)->pluck('id')->map(fn (mixed $id): int => (int) $id)->all());
    }

    $workshopId = (int) sizesWorkshopId();
    $categoryId = CurrentWorkshop::run($workshopId, fn (): int => (int) ProductCategory::query()->where('code', $category)->value('id'));

    return app(ProductSizes::class)->startingSizes($categoryId, $workshopId);
}

/**
 * A valid Store/UpdateSaleRequest payload (sells the active Denim Jacket today: needs the demo products), with overrides.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function validSalePayload(array $overrides = []): array
{
    return [
        'product_id' => pid(1),
        'quantity' => '3',
        'unit_price' => '89',
        'sold_on' => '2026-10-08',
        'note' => 'Web shop',
        ...$overrides,
    ];
}

/**
 * A valid Store/UpdateOrderRequest payload, with overrides: Boutique Lina's order of the card (Denim Jacket 50, Denim Jeans 5-pocket 30).
 * Each line carries both ways of counting (S-60): a `quantity` for a line that counts as one size (a line recorded before sizes), and
 * `sizes` for a line counted by size (the server uses the one that fits and ignores the other): the jacket S 10 · M 20 · L 15 · XL 5, the
 * jeans M 30. Needs the demo products (`prepareDemo()`). The order date is today (the frozen clock), so it is never in the future.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function validOrderPayload(array $overrides = []): array
{
    return [
        // INV-4: New order's Client card. A phone no client has yet, so the save adds Boutique Lina with the order.
        'client' => ['phone' => '71 234 567', 'name' => 'Boutique Lina', 'city' => 'Tunis', 'source' => 'walk_in', 'source_other' => ''],
        // INV-4-d: Edit order's picker. The client of the newest order, so an edit keeps it; New order ignores it.
        'client_id' => Order::query()->orderByDesc('id')->value('client_id'),
        'ordered_on' => now()->toDateString(),
        'note' => 'Deliver before 30 Oct, in 2 boxes',
        // INV-32-c: the hand-set status; an edit or a new order may override it.
        'order_status' => 'confirme',
        'lines' => [
            ['product_id' => pid(1), 'units' => orderUnits(pid(1), ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5'])],
            ['product_id' => pid(5), 'units' => orderUnits(pid(5), ['M' => '30'])],
        ],
        ...$overrides,
    ];
}

/**
 * The units of an order line as the form posts them (INV-13): colour id → size id → as typed, from size labels of the product's own
 * sizes (`'One size'` for a one-size product), or of the old list with code `$list` ('s_to_xl', 'eu_36_to_46', 'one_size'). The colour is the one with code `$colour` (made a colour of the product when it isn't),
 * or the product's first colour. A product the workshop can't see (another workshop's, or none) gets the first colour of the current
 * workshop and the Apparel sizes, so the payload still has a shape.
 *
 * @param  array<string, int|string|null>  $byLabel
 * @return array<int, array<int, int|string|null>>
 */
function orderUnits(?int $productId, array $byLabel, ?string $colour = null, ?string $list = null): array
{
    $product = $productId === null ? null : Product::withTrashed()->find($productId);

    if ($product === null) {
        return [(int) Colour::query()->ordered()->value('id') => sizeIds($byLabel)];
    }

    if ($colour !== null) {
        $colourId = Colour::query()->where('code', $colour)->firstOrFail()->id;
        $product->colours()->syncWithoutDetaching([$colourId => ['workshop_id' => $product->workshop_id]]);
    } else {
        $colourId = OrderLineSizeFactory::firstColourOf($product->id);
    }

    // `$list` (an old list code) for a line that counts by other sizes than its product's: "One size" for one recorded before sizes.
    $ids = sizesOf($product, $list)->pluck('id', 'label');
    $sizes = [];

    foreach ($byLabel as $label => $units) {
        $sizes[$ids->get((string) $label) ?? throw new InvalidArgumentException("No size {$label} for {$product->name}.")] = $units;
    }

    return [$colourId => $sizes];
}

/**
 * The stock per colour migration object (INV-21-a): `materials.stock_mode` / `cost_mode`, `material_colours`, `stock_movements.colour_id`
 * / `entry_group` and `production_cut_materials.colour_id`. It is the newest of the hand-kept list (F-60): a test that rolls any older
 * migration back rolls this one back first (before `quantityCellsMigration()`), and brings it back up last (after it). The older
 * rollback tests don't call it: `quantityCellsMigration()` carries it. The object returned here carries INV-21-b's widened restock index
 * (`materials_restock_idx` names `stock_mode`, so it must go before the column does): its `up()` runs INV-21-a, then the widening; its
 * `down()` takes the widening off first, and if INV-21-a then refuses, puts it back before rethrowing.
 */
function stockPerColourMigration(): Migration
{
    $stock = require database_path('migrations/2026_11_10_100000_add_stock_per_colour_to_materials.php');
    $index = require database_path('migrations/2026_11_10_100100_widen_materials_restock_index.php');

    return new class($stock, $index) extends Migration
    {
        public function __construct(private readonly Migration $stock, private readonly Migration $index) {}

        public function up(): void
        {
            $this->stock->up();
            $this->index->up();
        }

        public function down(): void
        {
            $this->index->down();

            try {
                $this->stock->down();
            } catch (Throwable $e) {
                $this->index->up();

                throw $e;
            }
        }
    };
}

/**
 * The quantity cells migration object (INV-16-a): `product_components.quantity_mode`, `product_component_quantities` and the
 * per-colour-and-size cut tables, which point at `sizes`, `product_sizes` and `colours`. It is the second newest of the hand-kept list
 * (F-60), below `stockPerColourMigration()`: a test that rolls any older migration back rolls this one back first (before
 * `sizesPerWorkshopMigration()`), and brings it back up last (after it). Because INV-21-a changes tables this one created (the
 * production cut materials) and refuses to go back while its data exists, the object returned here carries INV-21-a too: its `up()`
 * runs INV-16-a, then INV-21-a; its `down()` rolls INV-21-a back first, and if INV-16-a then refuses, brings INV-21-a back before
 * rethrowing. So the older rollback tests need no edit.
 */
function quantityCellsMigration(): Migration
{
    $cells = require database_path('migrations/2026_11_09_100000_add_quantity_cells_to_compositions.php');
    $stock = stockPerColourMigration();

    return new class($cells, $stock) extends Migration
    {
        public function __construct(private readonly Migration $cells, private readonly Migration $stock) {}

        public function up(): void
        {
            $this->cells->up();
            $this->stock->up();
        }

        public function down(): void
        {
            $this->stock->down();

            try {
                $this->cells->down();
            } catch (Throwable $e) {
                $this->stock->up();

                throw $e;
            }
        }
    };
}

/**
 * The sizes per workshop and product migration object (INV-18-c): `workshop_id` and `is_one_size` on `sizes`, `product_sizes`,
 * `product_category_sizes` and `order_lines.by_size`; the size lists and every `size_list_id` are gone. It is the second newest of the
 * hand-kept list (F-60), below `quantityCellsMigration()`: a test that rolls any older migration back rolls this one back first (before
 * `deliveryCountsMigration()`), and brings it back up last (after it). Because the INV-16-a tables point at the tables this one changes,
 * the object returned here carries INV-16-a too: its `down()` rolls INV-16-a back, then this migration; its `up()` the other way round.
 * So the older rollback tests need no edit.
 */
function sizesPerWorkshopMigration(): Migration
{
    $sizes = require database_path('migrations/2026_11_08_100000_sizes_per_workshop_and_product.php');
    $cells = quantityCellsMigration();

    return new class($sizes, $cells) extends Migration
    {
        public function __construct(private readonly Migration $sizes, private readonly Migration $cells) {}

        public function up(): void
        {
            $this->sizes->up();
            $this->cells->up();
        }

        public function down(): void
        {
            $this->cells->down();
            $this->sizes->down();
        }
    };
}

/**
 * The delivery counts migration object (INV-14-a): `delivered` and `cancelled` replace the stage counts of `order_lines` and
 * `order_line_sizes`, and the Ready-to-ship units go on the shelf as a restock. It is the newest of the hand-kept list (F-60): a test
 * that rolls back the order line colours (or anything below them) rolls this one back first, and brings it back up last.
 */
function deliveryCountsMigration(): Migration
{
    return require database_path('migrations/2026_11_07_100000_count_delivered_and_cancelled_on_orders.php');
}

/** A move window's `cells` in the default first colour, White (INV-13-e): `[White's id => [size id => units]]`. */
function whiteCells(array $bySizeId): array
{
    return [demoColour('WHT')->id => $bySizeId];
}

/**
 * What `MoveOrderLineUnits` takes (INV-13-e): "<colour id>:<size id>" → units, from size ids, in White unless `$colourId` says another.
 *
 * @param  array<int, int>  $bySizeId
 * @return array<string, int>
 */
function cellUnits(array $bySizeId, ?int $colourId = null): array
{
    $colourId ??= demoColour('WHT')->id;
    $cells = [];

    foreach ($bySizeId as $sizeId => $units) {
        $cells["{$colourId}:{$sizeId}"] = $units;
    }

    return $cells;
}

/** The only cell of a line with a single row, with these units (INV-13-e). */
function firstCell(OrderLine $line, int $units): array
{
    $row = $line->sizes()->firstOrFail();

    return ["{$row->colour_id}:{$row->size_id}" => $units];
}

/** The error key of one cell of an order line (INV-13): `lines.<line>.units.<colour id>.<size id>`. */
function unitsKey(int $line, array $units): string
{
    $colourId = array_key_first($units);

    return "lines.{$line}.units.{$colourId}.".array_key_first($units[$colourId]);
}

/**
 * The quantities of an order line by size id, from labels (S-60): `['M' => '20']` → `[<id of M> => '20']`. Labels of the Apparel list
 * (XS … XXXL) unless `$list` says another.
 *
 * @param  array<string, int|string|null>  $byLabel
 * @return array<int, int|string|null>
 */
function sizeIds(array $byLabel, string $list = 's_to_xl'): array
{
    $ids = sizesOf(null, $list)->pluck('id', 'label');
    $sizes = [];

    foreach ($byLabel as $label => $units) {
        $sizes[$ids->get((string) $label) ?? throw new InvalidArgumentException("No size {$label} in {$list}.")] = $units;
    }

    return $sizes;
}

/**
 * The labels of the three lists the workshops started with (ADR-0015, gone since INV-18-c): tests still say "the Apparel list" or "the
 * one-size list" when they mean these sizes of the current workshop.
 *
 * @var array<string, list<string>>
 */
const STARTING_LISTS = [
    's_to_xl' => ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
    'eu_36_to_46' => ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'],
    'one_size' => ['One size'],
];

/** The workshop the tests read sizes of: the current one, else the oldest. */
function sizesWorkshopId(): ?int
{
    return CurrentWorkshop::id() ?? Workshop::query()->orderBy('id')->value('id');
}

/**
 * The sizes of a product, in list order: position, then id (INV-18-c: read from `product_sizes`). Or, with `$list`, the sizes of the
 * current workshop that one of the three starting lists had ('s_to_xl', 'eu_36_to_46', 'one_size'); the Apparel ones for neither.
 * THE place where a test reads a size list.
 *
 * @return Collection<int, Size>
 */
function sizesOf(?Product $product = null, ?string $list = null): Collection
{
    if ($list === null && $product !== null) {
        return CurrentWorkshop::run($product->workshop_id, fn (): Collection => $product->sizes()->get()->toBase());
    }

    return CurrentWorkshop::run((int) sizesWorkshopId(), fn (): Collection => Size::query()
        ->whereIn('label', STARTING_LISTS[$list ?? 's_to_xl'])->ordered()->get()->toBase());
}

/** The id of the size with this label: of the product's sizes, or of the current workshop (`sizeId('M')`). */
function sizeId(string $label, ?Product $product = null): int
{
    $sizes = $product !== null
        ? sizesOf($product)
        : CurrentWorkshop::run((int) sizesWorkshopId(), fn (): Collection => Size::query()->ordered()->get()->toBase());

    return $sizes->firstWhere('label', $label)?->id
        ?? throw new InvalidArgumentException("No size {$label} for ".($product?->name ?? 'the workshop').'.');
}

/**
 * Each line of an order as the order's pages read it: its sizes in size order, `label => [quantity, delivered, cancelled]` (INV-14), by
 * product id. And the rule every write must keep (ADR-0016): a line's quantity and two counts are the sums of its rows.
 *
 * @return array<int, array<string, array{int, int, int}>>
 */
function sizedFigures(Order $order): array
{
    $figures = [];

    foreach ($order->lines()->with('sizes.size')->get() as $line) {
        $rows = $line->sizes->mapWithKeys(fn ($row): array => [$row->size->label => [$row->quantity, $row->delivered, $row->cancelled]]);

        expect($line->quantity)->toBe($rows->sum(fn (array $row): int => $row[0]))
            ->and($line->delivered)->toBe($rows->sum(fn (array $row): int => $row[1]))
            ->and($line->cancelled)->toBe($rows->sum(fn (array $row): int => $row[2]));

        $figures[$line->product_id] = $rows->all();
    }

    return $figures;
}

/**
 * Like `sizedFigures()`, keyed by colour and size (INV-13): product id → "Indigo M" (or the colour alone for a "One size" row) →
 * `[quantity, delivered, cancelled]`, rows in the line's order (colour list order, then size). Checks the sums too.
 *
 * @return array<int, array<string, array{int, int, int}>>
 */
function colourFigures(Order $order): array
{
    $figures = [];

    foreach ($order->lines()->with(['sizes.size', 'sizes.colour'])->get() as $line) {
        $rows = $line->sizes->mapWithKeys(fn ($row): array => [
            ($row->size->label === 'One size' ? $row->colour->name : "{$row->colour->name} {$row->size->label}") => [$row->quantity, $row->delivered, $row->cancelled],
        ]);

        expect($line->quantity)->toBe($rows->sum(fn (array $row): int => $row[0]))
            ->and($line->delivered)->toBe($rows->sum(fn (array $row): int => $row[1]))
            ->and($line->cancelled)->toBe($rows->sum(fn (array $row): int => $row[2]));

        $figures[$line->product_id] = $rows->all();
    }

    return $figures;
}

/**
 * A valid StoreRestockRequest payload, with overrides.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function validRestockPayload(array $overrides = []): array
{
    return [
        'quantity' => '500',
        'unit_price' => '0.36',
        'received_on' => '2026-10-08',
        'reference' => 'PO-2300',
        'update_unit_cost' => '1',
        ...$overrides,
    ];
}

/**
 * A real file on disk, sent under the given name and client MIME type. UploadedFile::fake() derives the type from the file
 * name, so only a real file proves that a photo rule looks at the content.
 */
function realUpload(string $name, string $content, string $clientMimeType): UploadedFile
{
    $path = tempnam(sys_get_temp_dir(), 'invory-photo-');
    file_put_contents($path, $content);

    return new UploadedFile($path, $name, $clientMimeType, null, true);
}

/*
|--------------------------------------------------------------------------
| Query budgets and partial reloads (ADR-0009, S-20)
|--------------------------------------------------------------------------
*/

/**
 * The SQL of every query the callback runs, in order.
 *
 * @return list<string>
 */
function queryLog(Closure $callback): array
{
    DB::flushQueryLog();
    DB::enableQueryLog();

    try {
        $callback();

        return array_map(static fn (array $entry): string => $entry['query'], DB::getQueryLog());
    } finally {
        DB::disableQueryLog();
        DB::flushQueryLog();
    }
}

/** How many SQL queries the callback runs. */
function countQueries(Closure $callback): int
{
    return count(queryLog($callback));
}

/**
 * The SQL run by one partial reload of a page (`X-Inertia-Partial-Data: <only>`), sent through Inertia's own testing API.
 * The first visit (the response you pass in) is not counted. `$assertions` receives the partial response's props.
 *
 * @param  TestResponse<Response>  $firstVisit
 * @param  list<string>  $only
 * @return list<string>
 */
function partialReloadQueries(TestResponse $firstVisit, array $only, Closure $assertions): array
{
    return queryLog(fn () => $firstVisit->assertInertia(
        fn (AssertableInertia $page) => $page->reloadOnly($only, $assertions),
    ));
}

/**
 * The queries whose SQL matches the pattern (case-insensitive regex, without delimiters).
 *
 * @param  list<string>  $queries
 * @return list<string>
 */
function queriesMatching(array $queries, string $pattern): array
{
    return array_values(array_filter($queries, static fn (string $sql): bool => preg_match('/'.$pattern.'/i', $sql) === 1));
}

/*
|--------------------------------------------------------------------------
| Products and their composition (S-04a)
|--------------------------------------------------------------------------
*/

/**
 * The four materials of the worked example in the invory-costing-domain skill, created through the factory.
 *
 * @return array{denim: Material, button: Material, thread: Material, label: Material}
 */
function workedExampleMaterials(string $buttonStock = '900.0000'): array
{
    return [
        'denim' => Material::factory()->create([
            'sku' => 'MAT-DEN-012', 'name' => 'Denim 12oz Indigo', 'category' => 'fabric', 'unit' => 'm',
            'unit_cost' => '8.5000', 'quantity_on_hand' => '250.0000',
        ]),
        'button' => Material::factory()->create([
            'sku' => 'MAT-BTN-017', 'name' => 'Metal shank button 17mm', 'category' => 'fastener', 'unit' => 'pc',
            'unit_cost' => '0.3500', 'quantity_on_hand' => $buttonStock,
        ]),
        'thread' => Material::factory()->create([
            'sku' => 'MAT-THR-PES', 'name' => 'Polyester thread', 'category' => 'thread', 'unit' => 'm',
            'unit_cost' => '0.0040', 'quantity_on_hand' => '20000.0000',
        ]),
        'label' => Material::factory()->create([
            'sku' => 'MAT-LBL-WVN', 'name' => 'Woven brand label', 'category' => 'label', 'unit' => 'pc',
            'unit_cost' => '0.1200', 'quantity_on_hand' => '400.0000',
        ]),
    ];
}

/**
 * The Denim Jacket composition of the worked example, as validated input for CreateProduct / SyncProductComponents.
 *
 * @param  array{denim: Material, button: Material, thread: Material, label: Material}  $materials
 * @return list<array{material_id: int, quantity: string, waste_percent: string, notes: string}>
 */
function workedExampleLines(array $materials): array
{
    return [
        ['material_id' => $materials['denim']->id, 'quantity' => '1.8000', 'waste_percent' => '10.00', 'notes' => 'Body'],
        ['material_id' => $materials['button']->id, 'quantity' => '8.0000', 'waste_percent' => '0.00', 'notes' => 'Front'],
        ['material_id' => $materials['thread']->id, 'quantity' => '120.0000', 'waste_percent' => '5.00', 'notes' => 'Seams'],
        ['material_id' => $materials['label']->id, 'quantity' => '1.0000', 'waste_percent' => '0.00', 'notes' => 'Neck'],
    ];
}

/**
 * Validated input for CreateProduct / UpdateProduct: the Denim Jacket (labor 12.0000, overhead 3.5000), with overrides.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function productData(array $overrides = []): array
{
    return [
        'sku' => 'PRD-DJ-001',
        'name' => 'Denim Jacket',
        'category' => 'apparel',
        'status' => 'active',
        'description' => 'A classic.',
        'labor_cost' => '12.0000',
        'overhead_cost' => '3.5000',
        'selling_price' => null,
        'colours' => [demoColour('WHT')->id],
        'components' => [],
        ...$overrides,
    ];
}

/**
 * The Denim Jacket of the worked example, created through the CreateProduct Action and read back with its composition loaded.
 *
 * @param  array{denim: Material, button: Material, thread: Material, label: Material}  $materials
 * @param  array<string, mixed>  $overrides
 */
function createDenimJacket(array $materials, array $overrides = [], ?User $actor = null): Product
{
    $product = app(CreateProduct::class)->handle(
        productData(['components' => workedExampleLines($materials), ...$overrides]),
        $actor ?? User::factory()->create(),
    );

    return Product::query()->with('components.material')->findOrFail($product->id);
}

/**
 * `workshop_id` for a raw DB::table() insert (S-44-b): the oldest workshop, created when there is none. Empty when the table has no
 * such column, because a test rolled the migration that adds it back: the same row helper then also serves the older shape.
 *
 * @return array<string, int>
 */
function rawWorkshop(string $table): array
{
    if (! Schema::hasColumn($table, 'workshop_id')) {
        return [];
    }

    return ['workshop_id' => DB::table('workshops')->orderBy('id')->value('id') ?? DB::table('workshops')->insertGetId(['created_at' => now(), 'updated_at' => now()])];
}

/**
 * The order status migration object (INV-32-a): `order_status` on `orders` and its index. It is newer than the orders one, so
 * `ordersMigration()` carries it: its `up()` runs the orders table, then this; its `down()` takes this off first. A test that rolls the
 * orders migration back (or anything below it) therefore needs no new call.
 */
function orderStatusMigration(): Migration
{
    return require database_path('migrations/2026_11_30_100000_add_order_status_to_orders.php');
}

/**
 * The order delivery and price snapshot migration object (INV-39-a): `delivery_city`, `delivery_address`, `total_price` and
 * `prices_saved_at` on `orders`, `unit_price` on `order_lines`, and the two PostgreSQL CHECKs. It is newer than the order status, so
 * `ordersMigration()` carries it: its `up()` runs the orders table, the status, then this; its `down()` takes this off first. A test
 * that rolls the orders migration back (or anything below it) therefore needs no new call.
 */
function orderDeliveryPriceMigration(): Migration
{
    return require database_path('migrations/2026_12_01_100000_add_order_delivery_and_prices.php');
}

/**
 * The orders migration object (S-48-a), with the order status of INV-32-a and the delivery and price snapshot columns of INV-39-a. It
 * depends on `(workshop_id, id)` of `products`, so a test that rolls an older migration back (the workshop columns, or anything below)
 * must roll this one back first, newest first as `migrate:rollback` does, and bring it back up after. Its `up()` runs the orders table,
 * the status column/index, then the delivery and price columns; its `down()` takes the delivery and price columns off first, then the
 * status column/index, then the tables, so the older rollback tests keep working without editing every caller.
 */
function ordersMigration(): Migration
{
    $orders = require database_path('migrations/2026_10_15_200000_create_orders_and_order_lines_tables.php');
    $status = orderStatusMigration();
    $delivery = orderDeliveryPriceMigration();

    return new class($orders, $status, $delivery) extends Migration
    {
        public function __construct(
            private readonly Migration $orders,
            private readonly Migration $status,
            private readonly Migration $delivery,
        ) {}

        public function up(): void
        {
            $this->orders->up();
            $this->status->up();
            $this->delivery->up();
        }

        public function down(): void
        {
            $this->delivery->down();
            $this->status->down();
            $this->orders->down();
        }
    };
}

/**
 * The stage counts migration object (S-49-a): three columns on `order_lines`. It is newer than the orders one, so a test that rolls the
 * orders migration (or anything below) back must roll this one back first, and bring it back up after the orders one (the hand-kept list, F-60).
 */
function stageCountsMigration(): Migration
{
    return require database_path('migrations/2026_10_16_100000_add_stage_counts_to_order_lines.php');
}

/**
 * The cuts migration object (S-53-a): two tables, and three reference columns on `stock_movements`. It points at orders, order lines,
 * materials and products, so a test that rolls the orders migration (or anything below) back must roll this one back first, newest
 * first, and bring it back up last (the hand-kept list, F-60).
 */
function cutsMigration(): Migration
{
    return require database_path('migrations/2026_10_16_200000_create_order_line_cuts_tables.php');
}

/**
 * The size lists migration object (S-58-a): two tables, and `size_list_id` on `product_categories`. It is newer than everything else
 * that touches `product_categories`, so a test that rolls the reference tables (S-21) back must roll this one back first, and bring it
 * back up last (the hand-kept list, F-60).
 */
function sizeListsMigration(): Migration
{
    return require database_path('migrations/2026_10_21_100000_create_size_lists_and_sizes_tables.php');
}

/**
 * The order line sizes migration object (S-60-a): one table, `size_list_id` on `order_lines` and `sizes` on `stock_movements`. It points at
 * order lines, size lists and sizes, and on PostgreSQL relies on `unique(workshop_id, id)` of `order_lines` (the cuts migration), so it is
 * the newest of the hand-kept list (F-60): a test that rolls any older one back (the size lists, the cuts, the stage counts, the orders or
 * anything below) must roll this one back first, and bring it back up last.
 */
function orderLineSizesMigration(): Migration
{
    return require database_path('migrations/2026_10_22_100000_create_order_line_sizes_table.php');
}

/**
 * The finished stock migration object (S-56-a): one table, pointing at products (on PostgreSQL through `unique(workshop_id, id)`), the
 * workshops and the sizes. It is the newest of the hand-kept list (F-60): a test that rolls any older one back (the order line sizes, the
 * size lists, the workshop columns or anything below) must roll this one back first, and bring it back up last.
 */
function productSizeStocksMigration(): Migration
{
    return require database_path('migrations/2026_10_23_100000_create_product_size_stocks_table.php');
}

/**
 * The product colours migration object (INV-1-e): one table that points at the products and the colours, and gives every product that
 * exists the first colour of its workshop. A test that rolls the products, colours or workshops tables back must roll this one back
 * first, and bring it back up last.
 */
function productColoursMigration(): Migration
{
    return require database_path('migrations/2026_10_30_200000_create_product_colours_table.php');
}

/**
 * The colours migration object (INV-1-a): one table that points at the workshops, and writes the 20 defaults into each one that exists.
 * A test that rolls the workshops table back must roll this one back first, and bring it back up after the workshops (the hand-kept
 * list, F-60).
 */
function coloursMigration(): Migration
{
    return require database_path('migrations/2026_10_30_100000_create_colours_table.php');
}

/**
 * The finished stock colour migration object (INV-2-a): `colour_id` on `product_size_stocks`, and on PostgreSQL a composite key to
 * `product_colours`. It is newer than the finished stock migration and than the product colours one, so a test that rolls either of
 * them back (or anything below: the order line sizes, the size lists, the colours, the workshop columns) must roll this one back first,
 * and bring it back up last (the hand-kept list, F-60).
 */
function productSizeStockColoursMigration(): Migration
{
    return require database_path('migrations/2026_10_31_100000_add_colour_to_product_size_stocks.php');
}

/**
 * The barcodes migration object (INV-8-a): `name_key` on `products`, `last_barcode_serial` on `workshops` and the two barcode tables, which
 * point at the workshops, colours, sizes and users. It was the newest of the hand-kept list (F-60) until INV-4's clients: a test that rolls any older one back
 * that it depends on (the workshop columns, the colours, the size lists or the products table) must roll this one back first, and bring it
 * back up last.
 */
function barcodesMigration(): Migration
{
    return require database_path('migrations/2026_11_01_100000_create_barcodes_tables.php');
}

/**
 * The clients migration object (INV-4-a): the `clients` table and `orders.client_id`, which point at the workshops, the users and the
 * orders table. It is in the hand-kept list (F-60): a test that rolls back any older migration it depends on (the workshop columns, the
 * orders table) rolls this one back first, and brings it back up last.
 */
function clientsMigration(): Migration
{
    return require database_path('migrations/2026_11_02_200000_create_clients_table.php');
}

/**
 * The restocks migration object (INV-3-a): `product_restocks` and `product_restock_lines`, whose lines point at the products, the colours
 * and the sizes (and, on PostgreSQL, at the products' `unique(workshop_id, id)`). It is the newest of the hand-kept list (F-60): a test that
 * rolls back any older migration they depend on (the workshop columns, the colours, the size lists or the products table) rolls this one
 * back first, and brings it back up last.
 */
function productRestocksMigration(): Migration
{
    return require database_path('migrations/2026_11_03_100000_create_product_restocks_tables.php');
}

/**
 * The production migration object (INV-5-a): phases, production cuts, batches and their moves, and `workshops.last_batch_number`. Its
 * batches point at the products, colours, sizes, materials and restocks. It was the newest of the hand-kept list (F-60) until INV-15's ticket codes: a
 * test that rolls back any older migration they depend on rolls this one back first, and brings it back up last.
 */
function productionMigration(): Migration
{
    return require database_path('migrations/2026_11_04_100000_create_production_tables.php');
}
/**
 * The ticket codes migration object (INV-15-a): `ticket_code` on `production_batches` and `scanned` on `production_batch_moves`. It was the
 * newest of the hand-kept list (F-60) until the label settings: a test that rolls the production migration back (or anything below it) rolls this one back first,
 * and brings it back up after the production one.
 */
function ticketCodesMigration(): Migration
{
    return require database_path('migrations/2026_11_05_100000_add_ticket_codes_to_production_batches.php');
}
/**
 * The label settings migration object (INV-15-g): `workshop_label_settings`, one row per workshop. It is the newest of the hand-kept list
 * (F-60): a test that rolls back the workshops (or anything rolled back with the production migration) rolls this one back first, and
 * brings it back up last.
 */
function labelSettingsMigration(): Migration
{
    return require database_path('migrations/2026_11_05_200000_create_workshop_label_settings_table.php');
}

/**
 * The starts and joins migration object (INV-31-a): `start_id` and `joined_into_id` on `production_batches`, the wider status CHECK. It is
 * newer than the production, ticket codes and label settings ones, so a test that rolls the production migration back (or anything below it)
 * rolls this one back right after the unit codes one (which is newer) and before the label settings one, and brings it back up right after the label settings one.
 */
function startsAndJoinsMigration(): Migration
{
    return require database_path('migrations/2026_11_14_100000_add_starts_and_joins_to_production_batches.php');
}

/**
 * The unit codes migration object (INV-17-a): `production_units`, `last_unit_number` on `production_batches`, `production_unit_id` on the
 * batch moves and `unit_label_size` on the label settings. Its units point at `production_batches` (PostgreSQL refuses to drop the batches
 * while they exist), so it is the newest of the hand-kept list (F-60): a test that rolls the production migration back (or anything below
 * it) rolls this one back first of all, then the starts and joins one, and brings both back up last, the starts one first.
 */
function productionUnitsMigration(): Migration
{
    return require database_path('migrations/2026_11_14_200000_create_production_units_table.php');
}

/**
 * The order line colours migration object (INV-13-a): `colour_id` on `order_line_sizes`, filled with each line's product's first colour.
 * It is the newest of the hand-kept list (F-60): a test that rolls back the order line sizes, the colours or the product colours (or
 * anything below them) rolls this one back first, and brings it back up last.
 */
function orderLineColoursMigration(): Migration
{
    return require database_path('migrations/2026_11_06_100000_add_colour_to_order_line_sizes.php');
}

/**
 * The TV link migration object (INV-27-a): the `tv_links` table, which points at `workshops` and `users`. It is newer than every
 * hand-kept helper above, so a test that rolls the workshops back drops this one first (newest dependent first, as
 * `migrate:rollback` does) and brings it back up last, once `workshops` and `users` exist (F-60).
 */
function tvLinksMigration(): Migration
{
    return require database_path('migrations/2026_12_04_100000_create_tv_links_table.php');
}

/**
 * The production restock move migration object (INV-40-a): `product_restocks.production_batch_move_id`, a nullable FK to
 * `production_batch_moves`. It is newer than every hand-kept helper above, and it depends on both the restocks and the production
 * tables, so a test that rolls either back rolls this one back first (newest first, as `migrate:rollback` does) and brings it back up
 * last, after them (F-60).
 */
function restockProductionMoveMigration(): Migration
{
    return require database_path('migrations/2026_12_07_100000_add_production_batch_move_to_product_restocks.php');
}

/**
 * Puts the finished stock of a product on the shelf, per colour (INV-2-a): `setFinishedStock($jacket, ['Black' => [1, 0, 2, 1], 'Indigo' => [2, 0, 3, 1]])`
 * is each colour's NAME → units per size in the order of the product's size list. It replaces every row of the product, links each
 * named colour to the product when it isn't (a colour at 0 is linked too, with no row), and leaves the product's other colours alone.
 *
 * @param  array<string, list<int>>  $byColour
 */
function setFinishedStock(Product $product, array $byColour): void
{
    $sizes = sizesOf($product)->values();

    ProductSizeStock::query()->where('product_id', $product->id)->delete();

    foreach ($byColour as $name => $units) {
        $colour = Colour::query()->where('name', $name)->firstOrFail();
        $product->colours()->syncWithoutDetaching([$colour->id => ['workshop_id' => $product->workshop_id]]);

        foreach ($units as $position => $count) {
            if ($count > 0) {
                ProductSizeStock::factory()->create(['product_id' => $product->id, 'colour_id' => $colour->id, 'size_id' => $sizes[$position]->id, 'units' => $count]);
            }
        }
    }
}

/**
 * An order of the current workshop with its lines (S-48-b). `$lines` is a list of `[Product, quantity]` in the order they are entered
 * (the position follows the list); by default Boutique Lina's order of the card: Denim Jacket 50 then Denim Jeans 5-pocket 30 (needs the
 * demo products). The lines are created last-first, so their ids run against their positions: a read that sorted by id would show.
 *
 * @param  array<string, mixed>  $attributes
 * @param  list<array{Product, int}>|null  $lines
 */
function bookOrder(array $attributes = [], ?array $lines = null): Order
{
    $lines ??= [[demoProduct('PRD-JKT-001'), 50], [demoProduct('PRD-JNS-005'), 30]];
    $order = Order::factory()->create([
        'client' => 'Boutique Lina', 'ordered_on' => '2026-10-15', 'note' => 'Deliver before 30 Oct, in 2 boxes', ...$attributes,
    ]);

    foreach (array_reverse($lines, true) as $position => [$product, $quantity]) {
        OrderLine::factory()->create(['order_id' => $order->id, 'product_id' => $product->id, 'quantity' => $quantity, 'position' => $position]);
    }

    return $order;
}

/**
 * Boutique Lina's order (as `bookOrder()`) with one line counted by size (S-60-a): Denim Jacket (needs the demo products), `$sizes` being
 * label => quantity, S 10 · M 20 · L 15 · XL 5 by default (50 units). `$stages` gives the counts of some sizes, label => [delivered,
 * cancelled] (INV-14), e.g. `['M' => [10, 0]]`; the line's figures are the sums.
 *
 * @param  array<string, int>  $sizes
 * @param  array<string, array{0?: int, 1?: int}>  $stages
 */
function bookSizedOrder(array $sizes = ['S' => 10, 'M' => 20, 'L' => 15, 'XL' => 5], array $stages = []): Order
{
    $order = Order::factory()->create(['client' => 'Boutique Lina', 'ordered_on' => '2026-10-15', 'note' => 'Deliver before 30 Oct, in 2 boxes']);
    OrderLine::factory()->sized($sizes, $stages)->create(['order_id' => $order->id, 'product_id' => demoProduct('PRD-JKT-001')->id, 'position' => 0]);

    return $order;
}

/**
 * Boutique Lina's order with its lines at given counts (INV-14): Denim Jacket then Denim Jeans 5-pocket (needs the demo products), each
 * `[quantity, delivered, cancelled]`; To deliver is what is left. Like `bookOrder()`, the lines are created last-first.
 *
 * @param  list<array{int, int, int}>  $counts
 */
function bookOrderWithCounts(array $counts): Order
{
    $products = [demoProduct('PRD-JKT-001'), demoProduct('PRD-JNS-005')];
    $order = Order::factory()->create(['client' => 'Boutique Lina', 'ordered_on' => '2026-10-15', 'note' => 'Deliver before 30 Oct, in 2 boxes']);

    foreach (array_reverse($counts, true) as $position => [$quantity, $delivered, $cancelled]) {
        OrderLine::factory()->counts($delivered, $cancelled)->create([
            'order_id' => $order->id, 'product_id' => $products[$position]->id, 'quantity' => $quantity, 'position' => $position,
        ]);
    }

    return $order;
}

/**
 * An order of the current workshop whose single line is fully delivered (needs the demo products). Hotel Dar Said's of the S-50 card by
 * default: Leather Tote 12, ordered 2 Oct 2026.
 *
 * @param  array<string, mixed>  $attributes
 */
function bookDeliveredOrder(array $attributes = [], int $product = 4, int $quantity = 12): Order
{
    $order = Order::factory()->create(['client' => 'Hotel Dar Said', 'ordered_on' => '2026-10-02', 'note' => null, ...$attributes]);
    OrderLine::factory()->delivered($quantity)->create(['order_id' => $order->id, 'product_id' => pid($product), 'quantity' => $quantity, 'position' => 0]);

    return $order;
}

/**
 * The three orders of the S-50 card, in INV-14's counts (needs the demo products): Boutique Lina, 15 Oct, Denim Jacket 50 (5 delivered)
 * and Denim Jeans 5-pocket 30 (5 cancelled); Concept Store Nour, 14 Oct, Classic White T-shirt 120; Hotel Dar Said, 2 Oct, Leather Tote
 * 12, all delivered. Two are open: 190 To deliver.
 *
 * @return array{lina: Order, nour: Order, dar_said: Order}
 */
function bookCardOrders(): array
{
    return [
        'lina' => bookOrderWithCounts([[50, 5, 0], [30, 0, 5]]),
        'nour' => bookOrder(['client' => 'Concept Store Nour', 'ordered_on' => '2026-10-14', 'note' => null], [[demoProduct('PRD-TSH-002'), 120]]),
        'dar_said' => bookDeliveredOrder(),
    ];
}

/**
 * Every figure an order must not touch: the Denim Jacket's capacity (112), the materials, their history, the sales and the dashboard.
 * Compare two snapshots with `toBe()`. Needs the demo (`prepareDemo()`) and the signed-in `$this->user` of the test.
 *
 * @return array<string, mixed>
 */
function figuresOrdersLeaveAlone(): array
{
    $dashboard = loadedPageProps(test()->actingAs(test()->user)->get(route('dashboard'))->assertOk());

    return [
        'can produce' => loadedPageProp(test()->actingAs(test()->user)->get(route('products.show', pid(1)))->assertOk(), 'product.capacity.max_producible'),
        'materials' => Material::query()->orderBy('id')->get()->toArray(),
        'stock movements' => StockMovement::query()->orderBy('id')->get()->toArray(),
        'sales' => Sale::query()->orderBy('id')->get()->toArray(),
        'dashboard' => Arr::only($dashboard, ['stats', 'top_products', 'needs_restock', 'recent_sales', 'alerts']),
    ];
}

/**
 * The example clients of INV-4's card, by name: source, city and phone. `demoClient('Amira Ben Salah')` adds her to the current
 * workshop (once per test: a second call is refused by the unique phone).
 *
 * @var array<string, array{string|null, string, string}>
 */
const DEMO_CLIENTS = [
    'Amira Ben Salah' => ['instagram', 'Sousse', '22 345 678'],
    'Boutique Lina' => ['walk_in', 'Tunis', '71 234 567'],
    'Mehdi Jaziri' => ['whatsapp', 'Ariana', '29 111 222'],
    'Nour Gharbi' => ['tiktok', 'Sfax', '55 123 456'],
    'Rania Hamdi' => ['website', 'Bizerte', '50 987 654'],
    'Yassine Trabelsi' => ['facebook', 'Tunis', '98 765 432'],
];

function demoClient(string $name): Client
{
    [$source, $city, $phone] = DEMO_CLIENTS[$name];

    return Client::factory()->create(['name' => $name, 'source' => $source, 'city' => $city, 'phone' => $phone]);
}

/**
 * An order of the client on that day with one line of the Leather Tote (needs the demo products): open (nothing delivered) or fully
 * delivered (INV-14), of `$units` units.
 */
function clientOrder(Client $client, string $orderedOn, bool $shipped = false, int $units = 2): Order
{
    $order = Order::factory()->create(['client_id' => $client->id, 'client' => $client->name, 'ordered_on' => $orderedOn]);
    OrderLine::factory()->counts($shipped ? $units : 0)->create(['order_id' => $order->id, 'product_id' => pid(4), 'quantity' => $units, 'position' => 0]);

    return $order;
}

/** Amira Ben Salah with the card's three orders: 28 Oct 2026 open, 14 Oct and 1 Sep 2026 shipped (3 orders, 1 open, last 28 Oct). */
function amiraWithOrders(): Client
{
    $amira = demoClient('Amira Ben Salah');
    clientOrder($amira, '2026-09-01', shipped: true);
    clientOrder($amira, '2026-10-14', shipped: true, units: 1);
    clientOrder($amira, '2026-10-28');

    return $amira;
}

/**
 * The six example clients of INV-4's card with their orders, so the Clients page reads as in AC-2 (orders · open · last order):
 * Amira 3 · 1 · 28 Oct, Boutique Lina 3 · 1 · 15 Oct, Mehdi 2 · 0 · 12 Oct, Nour 1 · 0 · 20 Oct, Rania 1 · 0 · 9 Oct, Yassine 1 · 1 ·
 * 27 Oct 2026. Needs the demo products.
 *
 * @return array<string, Client> by name
 */
function demoClientsWithOrders(): array
{
    $clients = ['Amira Ben Salah' => amiraWithOrders()];
    $orders = [
        'Boutique Lina' => [['2026-09-20', true], ['2026-10-01', true], ['2026-10-15', false]],
        'Mehdi Jaziri' => [['2026-09-05', true], ['2026-10-12', true]],
        'Nour Gharbi' => [['2026-10-20', true]],
        'Rania Hamdi' => [['2026-10-09', true]],
        'Yassine Trabelsi' => [['2026-10-27', false]],
    ];

    foreach ($orders as $name => $dates) {
        $clients[$name] = demoClient($name);

        foreach ($dates as [$date, $shipped]) {
            clientOrder($clients[$name], $date, $shipped);
        }
    }

    return $clients;
}

/**
 * INV-3's catalogue on top of the demo data: the Denim Jacket in Black, Indigo and Light wash with the card's shelf (Black 1 · 0 · 2 ·
 * 1, Indigo 2 · 0 · 3 · 1: 10 units), the Denim Jeans 5-pocket in Indigo with nothing on the shelf, and the Leather Tote ("One size")
 * in Camel (4 on the shelf) and Black. Returns the three products.
 *
 * @return array{jacket: Product, jeans: Product, tote: Product}
 */
function restockCatalogue(): array
{
    $colours = fn (Product $product, array $codes) => $product->colours()->sync(
        collect($codes)->mapWithKeys(fn (string $code): array => [demoColour($code)->id => ['workshop_id' => $product->workshop_id]])->all(),
    );

    [$jacket, $jeans, $tote] = [demoProduct('PRD-JKT-001'), demoProduct('PRD-JNS-005'), demoProduct('PRD-TOT-004')];
    ProductSizeStock::query()->whereIn('product_id', [$jacket->id, $jeans->id, $tote->id])->delete();
    $colours($jacket, ['BLK', 'IND', 'LWH']);
    $colours($jeans, ['IND']);
    $colours($tote, ['CAM', 'BLK']);

    setShelf($jacket, ['Black' => ['S' => 1, 'L' => 2, 'XL' => 1], 'Indigo' => ['S' => 2, 'L' => 3, 'XL' => 1]]);
    setShelf($tote, ['Camel' => ['One size' => 4]], 'one_size');

    return ['jacket' => $jacket, 'jeans' => $jeans, 'tote' => $tote];
}

/**
 * Finished units straight in the table, colour NAME → size label → units. A row exists only while it holds 1 or more (the PostgreSQL
 * `product_size_stocks_units_check`), so 0 deletes the row and creates none.
 *
 * @param  array<string, array<string, int>>  $byColour
 */
function setShelf(Product $product, array $byColour, string $list = 's_to_xl'): void
{
    foreach ($byColour as $name => $bySize) {
        foreach (sizeIds($bySize, $list) as $sizeId => $units) {
            $key = ['product_id' => $product->id, 'colour_id' => Colour::query()->where('name', $name)->value('id'), 'size_id' => $sizeId];
            $row = ProductSizeStock::query()->where($key)->first();
            if ($units === 0) {
                $row?->delete();

                continue;
            }

            $row === null ? ProductSizeStock::factory()->create([...$key, 'units' => $units]) : $row->update(['units' => $units]);
        }
    }
}

/**
 * The shelf of a product as `['Black' => ['S' => 1, 'L' => 2]]`: colours in list order, sizes in size order, only rows that exist.
 *
 * @return array<string, array<string, int>>
 */
function shelfByColour(Product $product): array
{
    $shelf = [];

    foreach (ProductSizeStock::query()->where('product_id', $product->id)->with(['size', 'colour'])->get()
        ->sortBy(fn (ProductSizeStock $row): array => [$row->colour->position, $row->colour->name, $row->size->position]) as $row) {
        $shelf[$row->colour->name][$row->size->label] = $row->units;
    }

    return $shelf;
}

/**
 * One product of New restock as the page sends it: every colour of the product × every size of its list, '' unless typed.
 *
 * @param  array<string, array<string, int|string>>  $typed  colour NAME → size label → what was typed
 * @return array{product_id: int, units: array<int, array<int, int|string>>}
 */
function restockLine(Product $product, array $typed): array
{
    $sizes = sizesOf($product);
    $units = [];

    foreach ($product->colours()->get() as $colour) {
        foreach ($sizes as $size) {
            $units[$colour->id][$size->id] = $typed[$colour->name][$size->label] ?? '';
        }
    }

    return ['product_id' => $product->id, 'units' => $units];
}

/**
 * A New restock body: today (the frozen demo day), no reference or note, and the lines given.
 *
 * @param  list<array{product_id: int, units: array<int, array<int, int|string>>}>  $lines
 * @return array<string, mixed>
 */
function restockBody(array $lines, array $overrides = []): array
{
    return ['restocked_on' => now()->toDateString(), 'reference' => '', 'note' => '', 'from_product' => null, 'products' => $lines, ...$overrides];
}

/**
 * INV-5's Progress example on top of INV-3's catalogue, on 30 Oct 2026: the phases Sewing and Finishing and the seven batches of the
 * card (26 units: In cutting 7 · Sewing 15 · Finishing 4), with the Denim Jeans 5-pocket's shelf Indigo 0 · 5 · 2 · 0. The batches
 * are factory-made: their production cuts remember no material. The counter stands at 154 (B-0153 and B-0154 are the card's Start
 * batch example), so the next batch is B-0155.
 *
 * @return array{user: User, jacket: Product, jeans: Product, tote: Product, sewing: ProductionPhase, finishing: ProductionPhase, batches: array<string, ProductionBatch>}
 */
function progressExample(TestCase $test): array
{
    $user = prepareDemo($test);
    ['jacket' => $jacket, 'jeans' => $jeans, 'tote' => $tote] = restockCatalogue();
    setShelf($jeans, ['Indigo' => ['M' => 5, 'L' => 2]]);
    $test->travelTo(CarbonImmutable::parse('2026-10-30 12:00:00'));

    $sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);

    $batches = [];

    foreach ([
        [146, $jeans, 'IND', 'S', 5, $sewing, '2026-10-26'],
        [147, $jacket, 'IND', 'S', 4, $sewing, '2026-10-27'],
        [149, $jacket, 'IND', 'M', 6, $sewing, '2026-10-28'],
        [148, $jacket, 'IND', 'M', 4, $finishing, '2026-10-29'],
        [150, $jacket, 'IND', 'M', 4, null, '2026-10-25'],
        [151, $jacket, 'LWH', 'L', 2, null, '2026-10-29'],
        [152, $jacket, 'LWH', 'XL', 1, null, '2026-10-29'],
    ] as [$number, $product, $colour, $size, $units, $phase, $since]) {
        $batches[ProductionBatch::labelOf($number)] = ProductionBatch::factory()->create([
            'number' => $number, 'product_id' => $product->id, 'colour_id' => demoColour($colour)->id,
            'size_id' => array_key_first(sizeIds([$size => 0])), 'units' => $units, 'phase_id' => $phase?->id,
            'phase_since' => $since, 'started_on' => $phase === null ? $since : '2026-10-23',
        ]);
    }

    CurrentWorkshop::run($user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 154])->save());

    return ['user' => $user, 'jacket' => $jacket, 'jeans' => $jeans, 'tote' => $tote, 'sewing' => $sewing, 'finishing' => $finishing, 'batches' => $batches];
}
