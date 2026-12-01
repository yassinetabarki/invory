<?php

use App\Models\Order;
use App\Models\OrderLine;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
|--------------------------------------------------------------------------
| The delivery fields and the price snapshot (INV-39-a, AC-1, AC-2, AC-3)
|--------------------------------------------------------------------------
|
| The five columns are nullable with no default: every order and line that exists stays null (— for City/Address, No price, no marker).
| PostgreSQL checks both prices are null or non-negative; SQLite relies on the application rules and its decimal cast. `down()` drops
| the checks first, then the line's column, then the order's four columns; `up()` restores them, the existing rows still null.
*/

it('adds the five nullable columns with no default, and drops and restores them', function () {
    $orderColumns = ['delivery_city', 'delivery_address', 'total_price', 'prices_saved_at'];
    $column = fn (string $table, string $name): array => collect(Schema::getColumns($table))->firstWhere('name', $name);

    foreach ($orderColumns as $name) {
        expect($column('orders', $name)['nullable'])->toBeTrue("orders.{$name} is not nullable")
            ->and($column('orders', $name)['default'])->toBeNull("orders.{$name} has a default");
    }

    expect($column('order_lines', 'unit_price')['nullable'])->toBeTrue('order_lines.unit_price is not nullable')
        ->and($column('order_lines', 'unit_price')['default'])->toBeNull('order_lines.unit_price has a default');

    // PostgreSQL keeps the length and the scale (`format_type` spells varchar out); SQLite reports the declared type without them
    // (the cast test below covers scale 4).
    if (DB::getDriverName() === 'pgsql') {
        expect($column('orders', 'delivery_city')['type'])->toBe('character varying(60)')
            ->and($column('orders', 'delivery_address')['type'])->toBe('character varying(200)')
            ->and($column('orders', 'total_price')['type'])->toBe('numeric(20,4)')
            ->and($column('orders', 'prices_saved_at')['type'])->toBe('timestamp(0) without time zone')
            ->and($column('order_lines', 'unit_price')['type'])->toBe('numeric(12,4)');
    } else {
        expect($column('orders', 'delivery_city')['type'])->toBe('varchar')
            ->and($column('orders', 'delivery_address')['type'])->toBe('varchar')
            ->and($column('orders', 'total_price')['type'])->toBe('numeric')
            ->and($column('orders', 'prices_saved_at')['type'])->toBe('datetime')
            ->and($column('order_lines', 'unit_price')['type'])->toBe('numeric');
    }

    $checks = fn (): array => DB::table('information_schema.table_constraints')
        ->where('constraint_type', 'CHECK')
        ->whereIn('constraint_name', ['orders_total_price_check', 'order_lines_unit_price_check'])
        ->orderBy('constraint_name')
        ->pluck('constraint_name')
        ->map(fn (mixed $name): string => (string) $name)
        ->all();

    if (DB::getDriverName() === 'pgsql') {
        expect($checks())->toBe(['order_lines_unit_price_check', 'orders_total_price_check']);
    }

    orderDeliveryPriceMigration()->down();

    expect(Schema::hasColumns('orders', $orderColumns))->toBeFalse()
        ->and(Schema::hasColumn('order_lines', 'unit_price'))->toBeFalse();

    if (DB::getDriverName() === 'pgsql') {
        expect($checks())->toBe([]);
    }

    orderDeliveryPriceMigration()->up();

    expect(Schema::hasColumns('orders', $orderColumns))->toBeTrue()
        ->and(Schema::hasColumn('order_lines', 'unit_price'))->toBeTrue();

    if (DB::getDriverName() === 'pgsql') {
        expect($checks())->toBe(['order_lines_unit_price_check', 'orders_total_price_check']);
    }
});

it('keeps an order and its line recorded before it with null delivery values, no price and no marker', function () {
    // The shape of before INV-39: the rows are written while the columns do not exist, as an older order was.
    orderDeliveryPriceMigration()->down();

    $order = Order::factory()->create(['client' => 'Boutique Lina', 'ordered_on' => '2026-10-15']);
    $line = OrderLine::factory()->create(['order_id' => $order->id, 'quantity' => 50]);

    orderDeliveryPriceMigration()->up();

    $storedOrder = DB::table('orders')->where('id', $order->id)->first();
    $storedLine = DB::table('order_lines')->where('id', $line->id)->first();

    expect($storedOrder->delivery_city)->toBeNull()
        ->and($storedOrder->delivery_address)->toBeNull()
        ->and($storedOrder->total_price)->toBeNull()
        ->and($storedOrder->prices_saved_at)->toBeNull()
        ->and($storedLine->unit_price)->toBeNull()
        ->and(Order::query()->findOrFail($order->id)->total_price)->toBeNull()
        ->and(OrderLine::query()->findOrFail($line->id)->unit_price)->toBeNull()
        ->and(Order::query()->findOrFail($order->id)->prices_saved_at)->toBeNull();

    // A second round trip keeps the same rows and leaves every new value null.
    orderDeliveryPriceMigration()->down();
    orderDeliveryPriceMigration()->up();

    expect(DB::table('orders')->where('id', $order->id)->exists())->toBeTrue()
        ->and(DB::table('order_lines')->where('id', $line->id)->exists())->toBeTrue()
        ->and(DB::table('orders')->where('id', $order->id)->value('total_price'))->toBeNull()
        ->and(DB::table('orders')->where('id', $order->id)->value('prices_saved_at'))->toBeNull()
        ->and(DB::table('order_lines')->where('id', $line->id)->value('unit_price'))->toBeNull();
});

it('makes PostgreSQL refuse a negative total price or unit price', function (string $table, string $column, string $constraint) {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The price CHECKs are PostgreSQL-only.');
    }

    $order = Order::factory()->create();
    $line = OrderLine::factory()->create(['order_id' => $order->id]);
    $id = $table === 'orders' ? $order->id : $line->id;

    // A savepoint, so the rejected row doesn't abort the surrounding transaction; the message names the constraint that fired.
    expect(fn () => DB::transaction(fn () => DB::table($table)->where('id', $id)->update([$column => '-0.0001'])))
        ->toThrow(QueryException::class, $constraint);
})->with([
    'a negative total price' => ['orders', 'total_price', 'orders_total_price_check'],
    'a negative unit price' => ['order_lines', 'unit_price', 'order_lines_unit_price_check'],
]);

it('accepts a null and a zero price, and the casts read zero as 0.0000', function () {
    if (DB::getDriverName() !== 'pgsql') {
        $this->markTestSkipped('The price CHECKs are PostgreSQL-only.');
    }

    $order = Order::factory()->create();
    $line = OrderLine::factory()->create(['order_id' => $order->id]);

    DB::table('orders')->where('id', $order->id)->update(['total_price' => null]);
    DB::table('order_lines')->where('id', $line->id)->update(['unit_price' => null]);

    expect(Order::query()->findOrFail($order->id)->total_price)->toBeNull()
        ->and(OrderLine::query()->findOrFail($line->id)->unit_price)->toBeNull();

    DB::table('orders')->where('id', $order->id)->update(['total_price' => '0.0000']);
    DB::table('order_lines')->where('id', $line->id)->update(['unit_price' => '0.0000']);

    expect(Order::query()->findOrFail($order->id)->total_price)->toBe('0.0000')
        ->and(OrderLine::query()->findOrFail($line->id)->unit_price)->toBe('0.0000');

    DB::table('orders')->where('id', $order->id)->update(['total_price' => '6520.0000']);

    expect(Order::query()->findOrFail($order->id)->total_price)->toBe('6520.0000');
});
