<?php

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/*
|--------------------------------------------------------------------------
| Every order gets the hand-set status (INV-32-a, AC-1)
|--------------------------------------------------------------------------
|
| The column is NOT NULL with Confirmé as its default, so the default is the backfill: every existing row, soft-deleted included, reads
| Confirmé. The index serves the Order status filter (INV-32-e). down() drops both, and up() brings them back.
*/

it('adds the order status with Confirmé on every order, deleted ones included, and drops it on rollback', function () {
    $order = Order::factory()->create();
    $deleted = Order::factory()->create();
    $deleted->delete();

    $index = ['workshop_id', 'order_status', 'ordered_on', 'id'];

    orderStatusMigration()->down();

    expect(Schema::hasColumn('orders', 'order_status'))->toBeFalse()
        ->and(Schema::hasIndex('orders', $index))->toBeFalse();

    orderStatusMigration()->up();

    $column = collect(Schema::getColumns('orders'))->firstWhere('name', 'order_status');

    expect($column['nullable'])->toBeFalse()
        ->and($column['default'])->toContain('confirme')
        ->and(Schema::hasIndex('orders', $index))->toBeTrue()
        ->and(DB::table('orders')->where('id', $order->id)->value('order_status'))->toBe('confirme')
        ->and(DB::table('orders')->where('id', $deleted->id)->value('order_status'))->toBe('confirme')
        ->and(Order::query()->findOrFail($order->id)->order_status)->toBe(OrderStatus::Confirme)
        ->and(Order::withTrashed()->findOrFail($deleted->id)->order_status)->toBe(OrderStatus::Confirme);

    // A row that says nothing takes the database default.
    $rawId = DB::table('orders')->insertGetId([
        'workshop_id' => $order->workshop_id,
        'client_id' => $order->client_id,
        'client' => 'Sans statut', 'ordered_on' => '2026-11-30', 'note' => null,
        'created_at' => now(), 'updated_at' => now(),
    ]);

    expect(DB::table('orders')->where('id', $rawId)->value('order_status'))->toBe('confirme');

    orderStatusMigration()->down();

    expect(Schema::hasColumn('orders', 'order_status'))->toBeFalse()
        ->and(Schema::hasIndex('orders', $index))->toBeFalse();
});
