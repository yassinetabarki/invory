<?php

use App\Models\Order;
use App\Models\OrderLine;
use App\Models\OrderLineSize;
use App\Models\Product;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
|--------------------------------------------------------------------------
| The orders and order_lines tables (S-48-a, AC-7 schema side)
|--------------------------------------------------------------------------
|
| RefreshDatabase has already run the migration. The rollback test runs it backwards and forwards again with the migration object:
| schema changes are transactional on SQLite and PostgreSQL, so RefreshDatabase's own transaction undoes them after the test.
| The composite keys and the CHECK only exist on PostgreSQL (the parity run).
| `ordersMigration()` also carries the order status migration (INV-32-a) and the delivery and price snapshot columns of INV-39-a, so its
| round trip proves the new columns and the status index.
*/

it('creates both tables with their columns, indexes and foreign keys, and drops both on rollback', function () {
    $foreignKeys = fn (string $table, string $parent) => collect(Schema::getForeignKeys($table))->firstWhere('foreign_table', $parent);

    expect(Schema::hasColumns('orders', ['id', 'workshop_id', 'client', 'ordered_on', 'note', 'delivery_city', 'delivery_address', 'total_price', 'prices_saved_at', 'order_status', 'user_id', 'created_at', 'updated_at', 'deleted_at']))->toBeTrue()
        ->and(Schema::hasColumns('order_lines', ['id', 'workshop_id', 'order_id', 'product_id', 'quantity', 'position', 'unit_price', 'created_at', 'updated_at']))->toBeTrue()
        ->and(Schema::hasIndex('orders', ['workshop_id', 'ordered_on', 'id']))->toBeTrue()
        ->and(Schema::hasIndex('orders', ['workshop_id', 'order_status', 'ordered_on', 'id']))->toBeTrue()
        ->and(Schema::hasIndex('order_lines', ['order_id', 'product_id'], 'unique'))->toBeTrue()
        ->and(Schema::hasIndex('order_lines', ['product_id']))->toBeTrue()
        ->and($foreignKeys('orders', 'workshops')['on_delete'])->toBe('restrict')
        ->and($foreignKeys('orders', 'users')['on_delete'])->toBe('set null')
        ->and($foreignKeys('order_lines', 'orders')['on_delete'])->toBe('cascade')
        ->and($foreignKeys('order_lines', 'products')['on_delete'])->toBe('restrict');

    // Newest first: the clients add a column to `orders`, the cuts point at lines and stock movements, the stage counts are columns of
    // `order_lines`. `ordersMigration()` carries INV-32-a and INV-39-a: its `down()` takes the delivery and price columns off, then the
    // order status column/index, before the tables.
    sizesPerWorkshopMigration()->down();
    deliveryCountsMigration()->down();
    orderLineColoursMigration()->down();
    clientsMigration()->down();
    productSizeStockColoursMigration()->down();
    productSizeStocksMigration()->down();
    orderLineSizesMigration()->down();
    cutsMigration()->down();
    stageCountsMigration()->down();
    ordersMigration()->down();

    expect(Schema::hasTable('order_lines'))->toBeFalse()
        ->and(Schema::hasTable('orders'))->toBeFalse();

    ordersMigration()->up();
    stageCountsMigration()->up();
    cutsMigration()->up();
    orderLineSizesMigration()->up();
    productSizeStocksMigration()->up();
    productSizeStockColoursMigration()->up();
    clientsMigration()->up();
    orderLineColoursMigration()->up();
    deliveryCountsMigration()->up();
    sizesPerWorkshopMigration()->up();

    $line = OrderLine::factory()->create();

    expect(Schema::hasTable('orders'))->toBeTrue()
        ->and(Schema::hasTable('order_lines'))->toBeTrue()
        ->and(Schema::hasColumns('orders', ['delivery_city', 'delivery_address', 'total_price', 'prices_saved_at', 'order_status']))->toBeTrue()
        ->and(Schema::hasColumns('order_lines', ['unit_price']))->toBeTrue()
        ->and(Schema::hasIndex('orders', ['workshop_id', 'order_status', 'ordered_on', 'id']))->toBeTrue()
        ->and(Order::query()->whereKey($line->order_id)->exists())->toBeTrue();
});

it('makes PostgreSQL refuse an order line that breaks a workshop, quantity or duplicate rule', function (Closure $override, string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The composite foreign keys and the CHECK are PostgreSQL-only.');
    }

    [$mine, $other] = [Workshop::factory()->create(), Workshop::factory()->create()];
    $make = fn (Workshop $workshop, string $model) => CurrentWorkshop::run($workshop, fn () => $model::factory()->create());
    $ids = [
        'order' => $make($mine, Order::class)->id,
        'product' => $make($mine, Product::class)->id,
        'spare product' => $make($mine, Product::class)->id,
        'foreign order' => $make($other, Order::class)->id,
        'foreign product' => $make($other, Product::class)->id,
        'mine' => $mine->id,
        'other' => $other->id,
    ];
    $row = ['workshop_id' => $ids['mine'], 'order_id' => $ids['order'], 'product_id' => $ids['product'], 'by_size' => false, 'quantity' => 1, 'position' => 0, 'created_at' => now(), 'updated_at' => now()];

    // The order already holds the product once, so a second line of it is refused.
    DB::table('order_lines')->insert($row);

    // A savepoint, so the rejected row doesn't abort the surrounding transaction; the message names the constraint that fired.
    expect(fn () => DB::transaction(fn () => DB::table('order_lines')->insert([...$row, ...$override($ids)])))
        ->toThrow(QueryException::class, $constraint);
})->with([
    'a workshop that is not its order\'s' => [fn (array $ids) => ['workshop_id' => $ids['other'], 'product_id' => $ids['foreign product']], 'order_lines_workshop_order_foreign'],
    'a workshop that is not its product\'s' => [fn (array $ids) => ['workshop_id' => $ids['other'], 'order_id' => $ids['foreign order']], 'order_lines_workshop_product_foreign'],
    'a quantity of 0' => [fn (array $ids) => ['product_id' => $ids['spare product'], 'quantity' => 0], 'order_lines_quantity_check'],
    'the same product twice on one order' => [fn (array $ids) => [], 'order_lines_order_id_product_id_unique'],
]);

it('adds the three stage counts at 0 to the lines that exist, and drops them on rollback (S-49-a)', function () {
    $line = OrderLine::factory()->create(['quantity' => 40]);

    // INV-14 replaced these columns; it goes first, and comes back after.
    sizesPerWorkshopMigration()->down();
    deliveryCountsMigration()->down();
    stageCountsMigration()->down();

    expect(Schema::hasColumns('order_lines', ['in_cutting', 'ready_to_ship', 'shipped']))->toBeFalse()
        ->and(DB::table('order_lines')->where('id', $line->id)->value('quantity'))->toBe(40);

    stageCountsMigration()->up();

    expect(DB::table('order_lines')->where('id', $line->id)->first(['in_cutting', 'ready_to_ship', 'shipped', 'quantity']))
        ->toMatchObject(['in_cutting' => 0, 'ready_to_ship' => 0, 'shipped' => 0, 'quantity' => 40]);

    deliveryCountsMigration()->up();
    sizesPerWorkshopMigration()->up();
});

it('makes PostgreSQL refuse a negative count and counts that add up to more than the quantity (INV-14-a)', function (array $counts, string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The count CHECKs are PostgreSQL-only.');
    }

    $line = OrderLine::factory()->create(['quantity' => 10]);

    // Counts that fill the quantity exactly are fine; a savepoint keeps the surrounding transaction alive after a refusal.
    DB::table('order_lines')->where('id', $line->id)->update(['delivered' => 7, 'cancelled' => 3]);

    expect(fn () => DB::transaction(fn () => DB::table('order_lines')->where('id', $line->id)->update($counts)))
        ->toThrow(QueryException::class, $constraint);
})->with([
    'a negative count' => [['cancelled' => -1], 'order_lines_delivery_counts_check'],
    'counts above the quantity' => [['delivered' => 8], 'order_lines_delivery_counts_total_check'],
]);

it('keeps every line equal to the sum of its size rows, whichever way the factory builds it (S-60-a)', function (Closure $make, bool $bySize, array $labels) {
    $line = OrderLine::with('sizes.size')->findOrFail($make()->id);

    expect($line->by_size)->toBe($bySize)
        ->and($line->sizes->map(fn (OrderLineSize $row) => $row->size->label)->all())->toBe($labels);

    foreach (['quantity', 'delivered', 'cancelled', 'to_deliver', 'settled'] as $figure) {
        expect($line->{$figure})->toBe($line->sizes->sum($figure), $figure);
    }
})->with([
    'by default' => [fn () => OrderLine::factory()->create(['quantity' => 40]), false, ['One size']],
    'counts()' => [fn () => OrderLine::factory()->counts(20, 10)->create(['quantity' => 50]), false, ['One size']],
    'delivered()' => [fn () => OrderLine::factory()->delivered(12)->create(), false, ['One size']],
    // Created out of order: the rows come back by the size's position, not by id.
    'sized()' => [
        fn () => OrderLine::factory()->sized(['XL' => 5, 'S' => 10, 'L' => 15, 'M' => 20], ['M' => [10, 0], 'XL' => [2, 3]])
            ->create(['product_id' => Product::factory()->create(['category' => 'apparel'])->id]),
        true, ['S', 'M', 'L', 'XL'],
    ],
]);

it('makes PostgreSQL refuse a size row that breaks a quantity, count or workshop rule (S-60-a)', function (Closure $override, string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The composite foreign key and the CHECKs are PostgreSQL-only.');
    }

    $line = OrderLine::factory()->sized(['S' => 10])->create(['product_id' => Product::factory()->create(['category' => 'apparel'])->id]);

    // A savepoint, so the rejected row doesn't abort the surrounding transaction; the message names the constraint that fired.
    expect(fn () => DB::transaction(fn () => OrderLineSize::factory()->create(['order_line_id' => $line->id, ...$override(Workshop::factory()->create())])))
        ->toThrow(QueryException::class, $constraint);
})->with([
    'a quantity of 0' => [fn () => ['quantity' => 0], 'order_line_sizes_quantity_check'],
    'a negative count' => [fn () => ['quantity' => 5, 'cancelled' => -1], 'order_line_sizes_delivery_counts_check'],
    'counts above the quantity' => [fn () => ['quantity' => 5, 'delivered' => 6], 'order_line_sizes_delivery_counts_total_check'],
    'a workshop that is not its line\'s' => [fn (Workshop $other) => ['workshop_id' => $other->id], 'order_line_sizes_workshop_line_foreign'],
]);
