<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ProductionUnitStatus;
use App\Models\Concerns\BelongsToWorkshop;
use Carbon\CarbonInterface;
use Database\Factories\ProductionUnitFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * One unit of a start with its own code (INV-17, ADR-0031), made only when asked, never changed, reused or deleted. It follows its unit
 * into every batch: `production_batch_id` is the batch that holds it now.
 *
 * @property int $id
 * @property int $workshop_id Never mass-assignable.
 * @property int $start_id The start's first batch. Never mass-assignable.
 * @property int $number At least 1, once per start, never reused.
 * @property int $production_batch_id The batch holding it now. Never mass-assignable.
 * @property string $code 24 random letters and digits in its label's QR link. Made on create, never mass-assignable, never sent to a page.
 * @property ProductionUnitStatus $status
 * @property int|null $product_restock_id The restock that put it in stock.
 * @property CarbonInterface|null $finished_at
 * @property CarbonInterface $created_at
 * @property CarbonInterface $updated_at
 */
#[Fillable(['number', 'status', 'product_restock_id', 'finished_at'])]
class ProductionUnit extends Model
{
    /** @use HasFactory<ProductionUnitFactory> */
    use BelongsToWorkshop, HasFactory;

    /** The length of a unit code. */
    public const CODE_LENGTH = 24;

    /** A start begun with this many units or more numbers its units on three digits. */
    public const WIDE_START_UNITS = 100;

    /** @var list<string> */
    protected $hidden = ['code'];

    protected static function booted(): void
    {
        static::creating(static function (ProductionUnit $unit): void {
            // Read raw: before the first save the code may not be set yet.
            if (! filled($unit->getAttribute('code'))) {
                $unit->code = self::newCode();
            }
        });
    }

    /** 62^24 possible codes make a clash next to impossible; the unique key on `code` is the last word. */
    public static function newCode(): string
    {
        return Str::random(self::CODE_LENGTH);
    }

    /**
     * "B-0147-03": the start's label and the unit's number on two digits, on three for every unit of a start begun with 100 units or
     * more; a longer number shows all its digits. Pure, so callers that list many units read the start numbers and started counts in
     * bulk and call this, instead of loading a start per unit.
     */
    public static function labelFor(int $startNumber, int $number, int $startedUnits): string
    {
        $width = $startedUnits >= self::WIDE_START_UNITS ? 3 : 2;

        return ProductionBatch::labelOf($startNumber).'-'.str_pad((string) $number, $width, '0', STR_PAD_LEFT);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['number' => 'integer', 'status' => ProductionUnitStatus::class, 'finished_at' => 'datetime'];
    }

    /**
     * The start's first batch. Its number is the label's.
     *
     * @return BelongsTo<ProductionBatch, $this>
     */
    public function start(): BelongsTo
    {
        return $this->belongsTo(ProductionBatch::class, 'start_id');
    }

    /**
     * The batch holding the unit now.
     *
     * @return BelongsTo<ProductionBatch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(ProductionBatch::class, 'production_batch_id');
    }

    /** @return BelongsTo<ProductRestock, $this> */
    public function restock(): BelongsTo
    {
        return $this->belongsTo(ProductRestock::class, 'product_restock_id');
    }
}
