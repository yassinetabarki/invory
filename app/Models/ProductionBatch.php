<?php

declare(strict_types=1);

namespace App\Models;

use App\Actions\Production\MoveBatch;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionItemKind;
use App\Models\Concerns\BelongsToWorkshop;
use Carbon\CarbonInterface;
use Database\Factories\ProductionBatchFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * A production record (INV-5, ADR-0023, INV-42, ADR-0034): a batch of units of one product in one colour and one size, made together for the
 * shelf, numbered per workshop ("B-0147"); or a piece: one unit followed on its own from an order card ("P-0007"). While in production it is
 * In cutting (`phase_id` null) or in one of the workshop's phases, since `phase_since`. Put in stock (all its units) or Undo batch ends it;
 * it is never deleted.
 *
 * @property int $id
 * @property int $workshop_id Never mass-assignable.
 * @property int $number At least 1, once per workshop and kind, never reused. Shown as {@see self::$label}.
 * @property ProductionItemKind $kind What the record is: a batch, or a piece. Never mass-assignable (force-filled); a null counts as a batch.
 * @property string|null $ticket_code 32 random letters and digits in its work ticket's QR code (INV-15, ADR-0024). Made on create for a
 *                                    batch only, never mass-assignable, never sent to a page; a piece has none.
 * @property int $product_id
 * @property int $colour_id
 * @property int $size_id
 * @property int $production_cut_id The Start batch whose materials it holds.
 * @property int|null $split_from_id The batch it was split from.
 * @property int|null $start_id The first batch of its start (itself for a batch made by Start batch, a split's parent's start; INV-31,
 *                              ADR-0030). Made on create, never mass-assignable; null only for an instant while the batch is inserted.
 * @property int|null $joined_into_id The batch its units were added to, once it is `joined`. Never mass-assignable.
 * @property int $last_unit_number The last number given to a unit code of this start (INV-17, ADR-0031): only the start's first
 *                                 batch's value is used, 0 until codes are made. Never reused, so never lowered.
 * @property int $units What it holds now, 1 to 1,000,000.
 * @property ProductionBatchStatus $status
 * @property int|null $phase_id Null = In cutting while in production; null again once it left Progress.
 * @property CarbonInterface $phase_since The day it got to its phase.
 * @property CarbonInterface $started_on The day its Start batch ran.
 * @property int|null $user_id Who started it. Never mass-assignable.
 * @property int|null $product_restock_id The restock its last Put in stock wrote.
 * @property CarbonInterface|null $finished_at
 * @property CarbonInterface|null $undone_at
 * @property int|null $undone_by
 * @property-read string $label "B-0147": a batch's number with at least four digits; "P-0007" for a piece.
 * @property CarbonInterface $created_at
 * @property CarbonInterface $updated_at
 */
#[Fillable(['number', 'product_id', 'colour_id', 'size_id', 'production_cut_id', 'split_from_id', 'units', 'status', 'phase_id', 'phase_since', 'started_on'])]
class ProductionBatch extends Model
{
    /** @use HasFactory<ProductionBatchFactory> */
    use BelongsToWorkshop, HasFactory;

    public const MAX_UNITS = 1000000;

    /** The length of a ticket code (INV-15, ADR-0024). */
    public const TICKET_CODE_LENGTH = 32;

    /** @var list<string> */
    protected $hidden = ['ticket_code'];

    /**
     * A new record is a batch until a writer force-fills a piece (INV-42, ADR-0034): the database has the same default, and Eloquent doesn't
     * read it back after an insert.
     *
     * @var array<string, mixed>
     */
    protected $attributes = ['kind' => 'batch'];

    /**
     * Every batch gets its own ticket code when it is made: by Start batch, by a split and by the factories. A split is a replicate of
     * its parent, so {@see MoveBatch} leaves the parent's code out of it. A piece has no work ticket (INV-42, ADR-0034).
     *
     * Every record also has a start (INV-31): one that isn't given its start (Start batch, the factories) is its own. A split is a replicate
     * of its parent and so already carries the parent's. The record's own id exists only after the insert, so the start is written right
     * after it (inside the writer's transaction) without saving the model again.
     */
    protected static function booted(): void
    {
        static::creating(static function (ProductionBatch $batch): void {
            // A piece has no ticket; its kind is force-filled before this hook (a null kind counts as a batch).
            if ($batch->isPiece()) {
                return;
            }

            // Read raw: before the first save the code may not be set yet.
            if (! filled($batch->getAttribute('ticket_code'))) {
                $batch->ticket_code = self::newTicketCode();
            }
        });

        static::created(static function (ProductionBatch $batch): void {
            if ($batch->start_id === null) {
                $batch->newModelQuery()->whereKey($batch->id)->toBase()->update(['start_id' => $batch->id]);
                $batch->setAttribute('start_id', $batch->id);
                $batch->syncOriginalAttribute('start_id');
            }
        });
    }

    /** 62^32 possible codes make a clash next to impossible; the unique key on `ticket_code` is the last word. */
    public static function newTicketCode(): string
    {
        return Str::random(self::TICKET_CODE_LENGTH);
    }

    /** "B-0147": a batch's number padded to four digits; B-10000 and on keep all of theirs. */
    public static function labelOf(int $number): string
    {
        return 'B-'.str_pad((string) $number, 4, '0', STR_PAD_LEFT);
    }

    /** "P-0007": a piece's number, padded like a batch's (INV-42, ADR-0034). */
    public static function pieceLabelOf(int $number): string
    {
        return 'P-'.str_pad((string) $number, 4, '0', STR_PAD_LEFT);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'kind' => ProductionItemKind::class,
            'number' => 'integer',
            'units' => 'integer',
            'status' => ProductionBatchStatus::class,
            'phase_since' => 'date',
            'started_on' => 'date',
            'finished_at' => 'datetime',
            'undone_at' => 'datetime',
        ];
    }

    /** @return Attribute<string, never> */
    protected function label(): Attribute
    {
        return Attribute::get(fn (): string => $this->isPiece() ? self::pieceLabelOf($this->number) : self::labelOf($this->number));
    }

    /**
     * A piece is one unit followed on its own; a batch is made for the shelf (INV-42, ADR-0034). Read raw: a query that selects a column
     * list without `kind` (the scan lookup, the tiles) reads a batch, and the strict mode would refuse the cast's missing attribute.
     */
    public function isPiece(): bool
    {
        return ($this->attributes['kind'] ?? null) === ProductionItemKind::Piece->value;
    }

    public function isInProduction(): bool
    {
        return $this->status === ProductionBatchStatus::InProduction;
    }

    public function isInCutting(): bool
    {
        return $this->isInProduction() && $this->phase_id === null;
    }

    /**
     * Deleted products stay readable: a batch shows "Denim Jacket (deleted)".
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    /** @return BelongsTo<Colour, $this> */
    public function colour(): BelongsTo
    {
        return $this->belongsTo(Colour::class);
    }

    /** @return BelongsTo<Size, $this> */
    public function size(): BelongsTo
    {
        return $this->belongsTo(Size::class);
    }

    /** @return BelongsTo<ProductionPhase, $this> */
    public function phase(): BelongsTo
    {
        return $this->belongsTo(ProductionPhase::class, 'phase_id');
    }

    /** @return BelongsTo<ProductionCut, $this> */
    public function cut(): BelongsTo
    {
        return $this->belongsTo(ProductionCut::class, 'production_cut_id');
    }

    /** @return BelongsTo<self, $this> */
    public function splitFrom(): BelongsTo
    {
        return $this->belongsTo(self::class, 'split_from_id');
    }

    /**
     * The first batch of this batch's start (itself for a batch made by Start batch).
     *
     * @return BelongsTo<self, $this>
     */
    public function start(): BelongsTo
    {
        return $this->belongsTo(self::class, 'start_id');
    }

    /**
     * The batch the units of a joined batch were added to.
     *
     * @return BelongsTo<self, $this>
     */
    public function joinedInto(): BelongsTo
    {
        return $this->belongsTo(self::class, 'joined_into_id');
    }

    /** @return HasMany<ProductionBatchMove, $this> */
    public function moves(): HasMany
    {
        return $this->hasMany(ProductionBatchMove::class);
    }

    /**
     * The batch's coded units (INV-17, ADR-0031): the units with their own code that it holds now, never more than its `units`
     * column (named apart so `with()` and `->units` don't collide).
     *
     * @return HasMany<ProductionUnit, $this>
     */
    public function codedUnits(): HasMany
    {
        return $this->hasMany(ProductionUnit::class, 'production_batch_id');
    }

    /**
     * The batches on Progress.
     *
     * @param  Builder<self>  $query
     */
    #[Scope]
    protected function inProduction(Builder $query): void
    {
        $query->where('status', ProductionBatchStatus::InProduction->value);
    }
}
