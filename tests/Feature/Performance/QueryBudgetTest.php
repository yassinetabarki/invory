<?php

use App\Domain\Barcodes\Ean13;
use App\Models\Barcode;
use App\Models\BarcodeName;
use App\Models\Colour;
use App\Models\Material;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\ProductSizeStock;
use App\Models\Sale;
use App\Models\Size;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\ExpectationFailedException;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Query budgets per page (ADR-0009 rule 8, S-20)
|--------------------------------------------------------------------------
|
| Every page stays within 10 SQL queries and runs the same number of queries with 12 and with 42 materials (so no N+1: the
| count may not grow with the number of rows). The 12 DemoCatalogSeeder materials are in the database, the clock is frozen.
| Strict models already throw on a lazy load; this also catches a query repeated per row.
*/

/** The most queries any page may run (the plan's budget, ≤ 10). */
const QUERY_BUDGET = 10;

// INV-38-a: the Orders list eager-loads its clients for `client_details` (the grid's phone and source):
// one constant query over the base budget, not a per-row query.
const ORDERS_INDEX_QUERY_BUDGET = QUERY_BUDGET + 1;

/**
 * The budget of one page: Edit product reads, besides the product, the five grouped queries of its size locks (INV-18-g, INV-16-e: stock, orders,
 * barcodes, production and material quantities, one each whatever the sizes), so it may run exactly 5 more.
 */
function queryBudgetOf(string $uri): int
{
    return QUERY_BUDGET + (preg_match('#/products/\d+/edit$#', parse_url($uri, PHP_URL_PATH) ?: '') === 1 ? 5 : 0);
}

beforeEach(function () {
    $this->user = prepareDemo($this);
    $this->material = demoMaterial('MAT-DEN-012');
});

/**
 * Every page, as a function of a material (the one the show and edit pages are about).
 *
 * @return array<string, array{Closure(Material): string}>
 */
dataset('pages', [
    'dashboard' => [fn (Material $material): string => route('dashboard')],
    'materials index' => [fn (Material $material): string => route('materials.index')],
    'materials index, second page' => [fn (Material $material): string => route('materials.index', ['page' => 2])],
    'materials index, filtered and sorted' => [fn (Material $material): string => route('materials.index', ['search' => 'a', 'category' => 'fabric', 'sort' => '-quantity_on_hand'])],
    'materials create' => [fn (Material $material): string => route('materials.create')],
    'materials show' => [fn (Material $material): string => route('materials.show', $material)],
    'materials edit' => [fn (Material $material): string => route('materials.edit', $material)],
    'products index' => [fn (Material $material): string => route('products.index')],
    'products create' => [fn (Material $material): string => route('products.create')],
    'products show' => [fn (Material $material): string => route('products.show', pid(1))],
    'products edit' => [fn (Material $material): string => route('products.edit', pid(1))],
    'sales index' => [fn (Material $material): string => route('sales.index')],
    'settings units' => [fn (Material $material): string => route('settings.units.index')],
    'settings material categories' => [fn (Material $material): string => route('settings.material-categories.index')],
    'settings product categories' => [fn (Material $material): string => route('settings.product-categories.index')],
]);

it('stays within the query budget and runs the same queries however many materials there are', function (Closure $url) {
    $uri = $url($this->material);
    actingAs($this->user);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get($uri)->assertOk();

    // 26 materials in all, so even the second page of the list has a row. The category and unit of the rows are eager-loaded
    // (two queries), and an empty page loads no row, so an empty baseline would run two queries fewer.
    Material::factory()->count(14)->create();

    $few = queryLog(fn () => $this->get($uri)->assertOk());

    Material::factory()->count(30)->create();

    $many = queryLog(fn () => $this->get($uri)->assertOk());

    expect(count($few))->toBeLessThanOrEqual(queryBudgetOf($uri), implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
})->with('pages');

/**
 * Every page that reads products (and the pages that read their compositions), as a function of a product and a material.
 *
 * @return array<string, array{Closure(Product, Material): string}>
 */
dataset('productPages', [
    'dashboard' => [fn (Product $product, Material $material): string => route('dashboard')],
    'products index' => [fn (Product $product, Material $material): string => route('products.index')],
    'products index, cant produce' => [fn (Product $product, Material $material): string => route('products.index', ['cant_produce' => 1])],
    'products index, searched' => [fn (Product $product, Material $material): string => route('products.index', ['search' => 'PRD', 'category' => 'apparel', 'status' => 'active'])],
    'products create' => [fn (Product $product, Material $material): string => route('products.create')],
    'products show' => [fn (Product $product, Material $material): string => route('products.show', $product)],
    'products edit' => [fn (Product $product, Material $material): string => route('products.edit', $product)],
    'sales index' => [fn (Product $product, Material $material): string => route('sales.index')],
    'materials index' => [fn (Product $product, Material $material): string => route('materials.index')],
    'materials show' => [fn (Product $product, Material $material): string => route('materials.show', $material)],
    'materials edit' => [fn (Product $product, Material $material): string => route('materials.edit', $material)],
    'settings product categories' => [fn (Product $product, Material $material): string => route('settings.product-categories.index')],
]);

it('stays within the query budget and runs the same queries with 3 and with 30 products', function (Closure $url) {
    // Start from 3 products (the demo ones and their sales go), each with a composition of 3 of the demo materials.
    Sale::query()->delete();
    Product::query()->forceDelete();

    $lines = fn (): array => array_map(
        fn (string $sku): array => ['material' => demoMaterial($sku), 'quantity' => '1.5000', 'waste_percent' => '5.00'],
        ['MAT-DEN-012', 'MAT-BTN-017', 'MAT-THR-PES'],
    );

    Product::factory()->count(3)->withComponents($lines())->create(['category' => 'apparel', 'status' => 'active']);

    $product = Product::query()->orderBy('id')->firstOrFail();
    $uri = $url($product, $this->material);
    actingAs($this->user);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get($uri)->assertOk();

    $few = queryLog(fn () => $this->get($uri)->assertOk());

    Product::factory()->count(27)->withComponents($lines())->create(['category' => 'apparel', 'status' => 'active']);

    $many = queryLog(fn () => $this->get($uri)->assertOk());

    expect(count($few))->toBeLessThanOrEqual(queryBudgetOf($uri), implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
})->with('productPages');

it('stays within the query budget and runs the same queries with 3 and with 25 orders of 5 lines', function () {
    $lines = array_map(fn (int $number): array => [demoProduct(DEMO_PRODUCT_SKUS[$number]), 10 * $number], [1, 2, 3, 4, 5]);
    $place = function (int $count) use ($lines): void {
        for ($i = 0; $i < $count; $i++) {
            bookOrder(['client' => "Client {$i}"], $lines);
        }
    };
    $uri = route('orders.index');
    actingAs($this->user);

    $place(3);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get($uri)->assertOk();

    $few = queryLog(fn () => $this->get($uri)->assertOk());

    $place(22);

    $many = queryLog(fn () => $this->get($uri)->assertOk());

    expect(count($few))->toBeLessThanOrEqual(ORDERS_INDEX_QUERY_BUDGET, implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget on the page of an order, however many lines it has', function () {
    $lines = array_map(fn (int $number): array => [demoProduct(DEMO_PRODUCT_SKUS[$number]), 10 * $number], [1, 2, 3, 4, 5]);
    $small = bookOrder(['client' => 'One line'], array_slice($lines, 0, 1));
    $big = bookOrder(['client' => 'Five lines'], $lines);
    actingAs($this->user);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get(route('orders.show', $small))->assertOk();

    $few = queryLog(fn () => $this->get(route('orders.show', $small))->assertOk());
    $many = queryLog(fn () => $this->get(route('orders.show', $big))->assertOk());

    expect(count($many))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $many))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget on New order, however many products it offers', function () {
    $uri = route('orders.create');
    actingAs($this->user);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get($uri)->assertOk();

    $few = queryLog(fn () => $this->get($uri)->assertOk());

    // 30 more products, in every kind of size list: the sizes come once, as `size_lists`, not per product.
    foreach (['apparel', 'footwear', 'bag'] as $category) {
        Product::factory()->count(10)->create(['category' => $category, 'status' => 'active']);
    }

    $many = queryLog(fn () => $this->get($uri)->assertOk());

    expect(count($few))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget on Edit order, however many lines and products there are', function () {
    $small = bookSizedOrder();
    $lines = array_map(fn (int $number): array => [demoProduct(DEMO_PRODUCT_SKUS[$number]), 10 * $number], [3, 4, 5, 7]);
    $big = bookOrder(['client' => 'Five lines'], $lines);
    OrderLine::factory()->sized(['S' => 4, 'XL' => 6])->create(['order_id' => $big->id, 'product_id' => demoProduct('PRD-TSH-002')->id, 'position' => 4]);
    actingAs($this->user);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get(route('orders.edit', $small))->assertOk();

    $few = queryLog(fn () => $this->get(route('orders.edit', $small))->assertOk());

    Product::factory()->count(20)->create(['category' => 'footwear', 'status' => 'active']);

    $many = queryLog(fn () => $this->get(route('orders.edit', $big))->assertOk());

    expect(count($few))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $few))
        ->and(count($many))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $many))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget when the deferred order tracker loads, however many lines the order has (INV-14)', function () {
    actingAs($this->user);
    $trackerQueries = function (Order $order): array {
        $firstVisit = $this->get(route('orders.show', $order))->assertOk();

        return partialReloadQueries($firstVisit, ['tracker'], fn (Assert $partial) => $partial->has('tracker.lines'));
    };
    $small = bookSizedOrder();
    $lines = array_map(fn (int $number): array => [demoProduct(DEMO_PRODUCT_SKUS[$number]), 10 * $number], [3, 4, 5, 7]);
    $big = bookOrder(['client' => 'Five lines'], $lines);
    OrderLine::factory()->sized(['S' => 4, 'XL' => 6])->create(['order_id' => $big->id, 'product_id' => demoProduct('PRD-TSH-002')->id, 'position' => 4]);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $trackerQueries($small);

    $few = $trackerQueries($small);
    $many = $trackerQueries($big);

    expect(count($many))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $many))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget when the deferred recent history of the materials list loads', function () {
    actingAs($this->user);
    $firstVisit = $this->get(route('materials.index'))->assertOk();

    $queries = partialReloadQueries($firstVisit, ['recent_history'], fn (Assert $partial) => $partial->has('recent_history'));

    expect(count($queries))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $queries));

    Material::factory()->count(30)->create();
    $firstVisit = $this->get(route('materials.index'))->assertOk();

    expect(partialReloadQueries($firstVisit, ['recent_history'], fn (Assert $partial) => $partial->has('recent_history')))
        ->toHaveCount(count($queries));
});

it('stays within the query budget when the deferred props of the product page load, however many sales there are', function () {
    actingAs($this->user);
    $uri = route('products.show', pid(1));
    // Only the deferred request is measured: the first visit happens outside the query log.
    $deferredQueries = function () use ($uri): array {
        $firstVisit = $this->get($uri)->assertOk();

        return queryLog(fn () => $firstVisit->assertInertia(
            fn (Assert $page) => $page->loadDeferredProps('default', fn (Assert $reloaded) => $reloaded->hasAll(['product', 'sales_last_30_days', 'recent_sales'])),
        ));
    };

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $deferredQueries();

    $few = $deferredQueries();

    Sale::factory()->for(demoProduct('PRD-JKT-001'))->count(30)->create();

    $many = $deferredQueries();

    expect(count($few))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('stays within the query budget when the deferred finished stock of the product page loads, however many colours and sizes the product has', function () {
    actingAs($this->user);
    $stockQueries = function (int $productId): array {
        $firstVisit = $this->get(route('products.show', $productId))->assertOk();

        return partialReloadQueries($firstVisit, ['finished_stock'], fn (Assert $partial) => $partial->has('finished_stock.sizes')->has('finished_stock.colours'));
    };
    // Stock in every size of the shoe in each of the workshop's 20 colours (more than 12 colours x 11 sizes), and in one size of one
    // colour of the jacket: the colours and the rows read are one query each either way.
    $shoe = Product::query()->findOrFail(pid(3));
    $colourIds = Colour::query()->pluck('id');
    $shoe->colours()->syncWithPivotValues($colourIds->all(), ['workshop_id' => $shoe->workshop_id]);
    $sizeIds = Size::query()->whereIn('label', array_map('strval', range(36, 46)))->pluck('id');
    ProductSizeStock::query()->insert($colourIds->flatMap(fn (int $colourId) => $sizeIds->map(fn (int $sizeId): array => [
        'workshop_id' => $shoe->workshop_id, 'product_id' => $shoe->id, 'colour_id' => $colourId, 'size_id' => $sizeId, 'units' => 2, 'created_at' => now(), 'updated_at' => now(),
    ]))->all());
    ProductSizeStock::factory()->create(['product_id' => pid(1), 'units' => 2]);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $stockQueries(pid(1));

    $jacket = $stockQueries(pid(1));
    $shoe = $stockQueries(pid(3));

    expect(count($shoe))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $shoe))
        ->and(count($shoe))->toBe(count($jacket), implode(PHP_EOL, $shoe));
});

it('stays within the query budget when the stock group of the product page loads with the barcodes, however many colours, sizes and sharing products there are', function () {
    actingAs($this->user);
    $stockQueries = function (int $productId): array {
        $firstVisit = $this->get(route('products.show', $productId))->assertOk();

        return partialReloadQueries($firstVisit, ['finished_stock', 'barcodes'], fn (Assert $partial) => $partial->has('finished_stock.colours')->has('barcodes.colours'));
    };
    // Gives a product these colours, a barcode for every colour and size under its name, and `$sharing` other products of the same name
    // that have the same colours: the numbers and the sharing products are one query each however many there are.
    $arrange = function (Product $product, int $colours, int $sharing): void {
        $colourIds = Colour::query()->ordered()->limit($colours)->pluck('id')->all();
        $product->colours()->syncWithPivotValues($colourIds, ['workshop_id' => $product->workshop_id]);
        $sizeIds = sizesOf($product)->pluck('id')->all();
        $rows = [];

        foreach ($colourIds as $colourId) {
            foreach ($sizeIds as $sizeId) {
                $rows[] = ['workshop_id' => $product->workshop_id, 'number' => Ean13::inStore(count($rows) + 1 + 1000 * $product->id), 'colour_id' => $colourId, 'size_id' => $sizeId, 'created_at' => now(), 'updated_at' => now()];
            }
        }

        Barcode::query()->insert($rows);
        $ids = Barcode::query()->whereIn('number', array_column($rows, 'number'))->pluck('id', 'number');
        BarcodeName::query()->insert(array_map(fn (array $row): array => [
            'workshop_id' => $row['workshop_id'], 'barcode_id' => $ids[$row['number']], 'name_key' => $product->name_key,
            'colour_id' => $row['colour_id'], 'size_id' => $row['size_id'], 'created_at' => now(), 'updated_at' => now(),
        ], $rows));

        foreach (Product::factory()->count($sharing)->create(['name' => $product->name, 'category_id' => $product->category_id]) as $twin) {
            $twin->colours()->syncWithPivotValues($colourIds, ['workshop_id' => $twin->workshop_id]);
        }
    };
    // The shoe has 12 colours x 11 sizes and 6 products that share them; the jacket 2 colours x 4 sizes and 1.
    $arrange(Product::query()->findOrFail(pid(3)), 12, 6);
    $arrange(Product::query()->findOrFail(pid(1)), 2, 1);

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $stockQueries(pid(1));

    $jacket = $stockQueries(pid(1));
    $shoe = $stockQueries(pid(3));

    expect(count($shoe))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $shoe))
        ->and(count($shoe))->toBe(count($jacket), implode(PHP_EOL, $shoe));
});

it('stays within the query budget on Settings > Colours, with 3 and with 40 colours', function () {
    $uri = route('settings.colours.index');
    actingAs($this->user);

    // The demo workshop holds the 20 defaults: keep 3 of them, then add 37 so the list has 40.
    Colour::query()->whereNotIn('id', Colour::query()->ordered()->limit(3)->pluck('id'))->delete();

    // Warm up: the first request of a process may run one-off queries (schema introspection, the framework's own caches).
    $this->get($uri)->assertOk();

    $few = queryLog(fn () => $this->get($uri)->assertOk());

    Colour::factory()->count(37)->create();

    $many = queryLog(fn () => $this->get($uri)->assertOk());

    expect(Colour::query()->count())->toBe(40)
        ->and(count($few))->toBeLessThanOrEqual(QUERY_BUDGET, implode(PHP_EOL, $few))
        ->and(count($many))->toBe(count($few), implode(PHP_EOL, $many));
});

it('has a reusable query budget expectation', function () {
    actingAs($this->user);

    expect(fn () => $this->get(route('materials.create'))->assertOk())->toRunAtMostQueries(QUERY_BUDGET);

    expect(countQueries(fn () => Material::query()->count()))->toBe(1)
        ->and(countQueries(fn () => null))->toBe(0);
});

it('fails the query budget expectation when a callback runs too many queries', function () {
    expect(fn () => expect(function () {
        Material::query()->count();
        Material::query()->count();
    })->toRunAtMostQueries(1))->toThrow(ExpectationFailedException::class);
});
