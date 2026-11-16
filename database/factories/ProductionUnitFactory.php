<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionUnit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * A unit with its own code, in production, in a new batch (which is its own start) or the batch a test passes as `production_batch_id`
 * (it then belongs to that batch's start and workshop), numbered after the last unit of that start. Override only what a test is about.
 *
 * @extends Factory<ProductionUnit>
 */
class ProductionUnitFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'production_batch_id' => ProductionBatch::factory(),
            'workshop_id' => static fn (array $attributes): mixed => ProductionBatch::query()->whereKey($attributes['production_batch_id'])->value('workshop_id'),
            'start_id' => static fn (array $attributes): mixed => ProductionBatch::query()->whereKey($attributes['production_batch_id'])->value('start_id'),
            'number' => static fn (array $attributes): int => 1 + (int) ProductionUnit::query()->where('start_id', $attributes['start_id'])->max('number'),
            'status' => ProductionUnitStatus::InProduction,
        ];
    }
}
