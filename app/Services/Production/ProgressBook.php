<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Enums\ProductionItemKind;
use App\Enums\ProductionUnitStatus;
use App\Models\Colour;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionUnit;
use App\Models\ProductSizeStock;
use App\Models\Size;
use App\Services\Products\ProductSizes;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

/**
 * The read side of Progress (INV-5-f, AC-3 and AC-4): the tiles, the product cards of "All phases" and the view of one phase. Read-only;
 * the workshop scope limits every query to the current workshop. Every figure is added up here, never on the page. Whole units only.
 *
 * Filters: `product` and `colour` (ids, or null). Only production records in production count — batches and pieces alike (INV-42,
 * ADR-0034); finished and undone ones never show. A piece is a record of its own, counted apart from the batches wherever they are.
 */
final readonly class ProgressBook
{
    public const PRODUCTS_PER_PAGE = 10;

    public const BATCHES_PER_PAGE = 25;

    public function __construct(private ProductSizes $productSizes) {}

    /**
     * The tiles: the units in production per step of the path (In cutting first), with the filters.
     *
     * @return list<array{phase: string|int, name: string, units: int}>
     */
    public function tiles(ProductionPath $path, ?int $product, ?int $colour): array
    {
        $byPhase = [];

        foreach ($this->filtered($product, $colour)->groupBy('phase_id')->toBase()->selectRaw('phase_id, SUM(units) as units')->get() as $group) {
            $byPhase[ProductionPath::refOf($group->phase_id === null ? null : (int) $group->phase_id)] = (int) $group->units;
        }

        return array_map(static fn (array $step): array => [
            'phase' => $step['ref'],
            'name' => $step['name'],
            'units' => $byPhase[$step['ref']] ?? 0,
        ], $path->steps);
    }

    /** The units in production, with the filters (the All phases tile) or without (null filters). */
    public function units(?int $product = null, ?int $colour = null): int
    {
        return (int) $this->filtered($product, $colour)->sum('units');
    }

    /** True when the workshop has any production record in production (a batch or a piece): tells "Nothing in production" from no match. */
    public function hasBatches(): bool
    {
        return ProductionBatch::query()->inProduction()->exists();
    }

    /**
     * The product cards of "All phases" (AC-3): the products with units in production, A → Z, 10 a page, each with its rows per colour
     * (a subtotal row, then a row per size in production) and its Total. Five queries for a page, whatever its size. Its units and rows
     * include a piece's unit; `batches` counts batches only and `pieces` the piece records (INV-42, ADR-0034).
     *
     * @return LengthAwarePaginator<int, array{product: Product, units: int, batches: int, pieces: int, one_size: bool, rows: list<array{colour: Colour, size: Size|null, by_phase: list<int>, in_production: int, on_shelf: int|null}>, total: array{by_phase: list<int>, in_production: int}}>
     */
    public function products(ProductionPath $path, ?int $product, ?int $colour): LengthAwarePaginator
    {
        $page = Product::withTrashed()
            ->whereIn('id', $this->filtered($product, $colour)->select('product_id'))
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(self::PRODUCTS_PER_PAGE)
            ->withQueryString();

        $ids = $page->getCollection()->modelKeys();

        $groups = $this->filtered($product, $colour)
            ->whereIn('product_id', $ids)
            ->groupBy('product_id', 'colour_id', 'size_id', 'phase_id')
            ->toBase()
            ->selectRaw(
                'product_id, colour_id, size_id, phase_id, SUM(units) as units,'
                .' SUM(CASE WHEN kind = ? THEN 1 ELSE 0 END) as batches,'
                .' SUM(CASE WHEN kind = ? THEN 1 ELSE 0 END) as pieces',
                [ProductionItemKind::Batch->value, ProductionItemKind::Piece->value],
            )
            ->get();

        $colours = Colour::query()->whereIn('id', $groups->pluck('colour_id')->unique()->all())->ordered()->get()->keyBy('id');
        $sizes = Size::query()->whereIn('id', $groups->pluck('size_id')->unique()->all())->get()->keyBy('id');
        $shelf = $this->shelf(array_values(array_map('intval', $ids)));
        $refs = array_column($path->steps, 'ref');
        // One read for the whole page: each product asks for its sizes below.
        $this->productSizes->forProducts($page->items());

        return $page->through(function (Product $product) use ($groups, $colours, $sizes, $shelf, $refs): array {
            $mine = $groups->where('product_id', $product->id);
            $oneSize = $this->productSizes->of($product)->oneSize;
            $rows = [];
            $total = array_fill(0, count($refs), 0);

            foreach ($colours as $colour) {
                $ofColour = $mine->where('colour_id', $colour->id);

                if ($ofColour->isEmpty()) {
                    continue;
                }

                $colourRow = array_fill(0, count($refs), 0);
                $sizeRows = [];

                foreach ($ofColour->pluck('size_id')->unique()->sortBy(static fn (mixed $id): array => [$sizes[$id]->position, (int) $id]) as $sizeId) {
                    $byPhase = array_map(
                        static fn (string|int $ref): int => (int) $ofColour->where('size_id', $sizeId)->first(
                            static fn (object $group): bool => ProductionPath::refOf($group->phase_id === null ? null : (int) $group->phase_id) === $ref,
                        )?->units,
                        $refs,
                    );

                    foreach ($byPhase as $i => $units) {
                        $colourRow[$i] += $units;
                        $total[$i] += $units;
                    }

                    $sizeRows[] = [
                        'colour' => $colour,
                        'size' => $sizes[$sizeId],
                        'by_phase' => $byPhase,
                        'in_production' => array_sum($byPhase),
                        'on_shelf' => $shelf[$product->id][$colour->id][(int) $sizeId] ?? 0,
                    ];
                }

                // A "One size" product has colour rows only: its one size row carries the shelf.
                if ($oneSize) {
                    $rows[] = $sizeRows[0];

                    continue;
                }

                $rows[] = ['colour' => $colour, 'size' => null, 'by_phase' => array_values($colourRow), 'in_production' => array_sum($colourRow), 'on_shelf' => null];
                array_push($rows, ...$sizeRows);
            }

            return [
                'product' => $product,
                'units' => array_sum($total),
                'batches' => (int) $mine->sum('batches'),
                'pieces' => (int) $mine->sum('pieces'),
                'one_size' => $oneSize,
                'rows' => $rows,
                'total' => ['by_phase' => array_values($total), 'in_production' => array_sum($total)],
            ];
        });
    }

    /**
     * The view of one phase (AC-4): its records, oldest first (the day they got there, then the batch), 25 a page, each with "days
     * since" and what its colour and size has on the shelf; and the heading's figures. A piece (INV-42, ADR-0034) is a row of its own,
     * mixed in, and the heading counts batches and pieces apart. Each batch also carries who it was split from, its start line and the
     * batch of its start in the next and the previous step (INV-31, ADR-0030 section 3).
     *
     * @return array{units: int, batch_count: int, piece_count: int, product_count: int, oldest_since: string|null, batches: LengthAwarePaginator<int, array{batch: ProductionBatch, one_size: bool, since_days: int, on_shelf: int, split_from: string|null, start_line: string|null, unit_codes: array{coded: int, units: int}|null, joins: array{forward: array{number: string, units: int}|null, back: array{number: string, units: int}|null}}>}
     */
    public function phase(string|int $ref, ?int $product, ?int $colour): array
    {
        $inPhase = fn (): Builder => $this->filtered($product, $colour)->where('phase_id', ProductionPath::phaseIdOf($ref));

        // The two kinds counted in the one stats query, on SQLite and PostgreSQL alike; units, products and the oldest day read both.
        $stats = $inPhase()->toBase()
            ->selectRaw(
                'COALESCE(SUM(units), 0) as units,'
                .' SUM(CASE WHEN kind = ? THEN 1 ELSE 0 END) as batches,'
                .' SUM(CASE WHEN kind = ? THEN 1 ELSE 0 END) as pieces,'
                .' COUNT(DISTINCT product_id) as products, MIN(phase_since) as oldest',
                [ProductionItemKind::Batch->value, ProductionItemKind::Piece->value],
            )
            ->first();

        $page = $inPhase()
            ->with(['product', 'colour', 'size', 'splitFrom'])
            ->orderBy('phase_since')
            ->orderBy('id')
            ->paginate(self::BATCHES_PER_PAGE)
            ->withQueryString();

        $shelf = $this->shelf(array_values(array_unique(array_map(static fn (ProductionBatch $batch): int => $batch->product_id, $page->items()))));
        $today = today();
        // One read for the whole page: each batch asks for its product's sizes below.
        $this->productSizes->forProducts(array_map(static fn (ProductionBatch $batch): Product => $batch->product, $page->items()));

        // Where the page's starts are (INV-31): their lines and join targets, each read once for the whole page.
        $path = ProductionPath::current();
        $startIds = array_values(array_unique(array_map(static fn (ProductionBatch $batch): int => (int) $batch->start_id, $page->items())));
        $lines = StartLines::for($startIds, $path);
        $targets = JoinTarget::inSteps($startIds);
        $forward = $path->next($ref)['ref'] ?? null;
        $back = $path->previous($ref)['ref'] ?? null;
        $coded = $this->codedCounts(array_values(array_map(static fn (ProductionBatch $batch): int => $batch->id, $page->items())));

        return [
            'units' => (int) ($stats->units ?? 0),
            'batch_count' => (int) ($stats->batches ?? 0),
            'piece_count' => (int) ($stats->pieces ?? 0),
            'product_count' => (int) ($stats->products ?? 0),
            'oldest_since' => $stats?->oldest === null ? null : substr((string) $stats->oldest, 0, 10),
            'batches' => $page->through(fn (ProductionBatch $batch): array => [
                'batch' => $batch,
                'one_size' => $this->productSizes->of($batch->product)->oneSize,
                'since_days' => (int) $batch->phase_since->diffInDays($today),
                'on_shelf' => $shelf[$batch->product_id][$batch->colour_id][$batch->size_id] ?? 0,
                'split_from' => $batch->splitFrom?->label,
                'start_line' => $lines[(int) $batch->start_id] ?? null,
                'unit_codes' => isset($coded[$batch->id]) ? ['coded' => $coded[$batch->id], 'units' => $batch->units] : null,
                'joins' => [
                    'forward' => $forward === null ? null : ($targets[(int) $batch->start_id][$forward] ?? null),
                    'back' => $back === null ? null : ($targets[(int) $batch->start_id][$back] ?? null),
                ],
            ]),
        ];
    }

    /**
     * The coded units still in production per batch (INV-17-c), in one grouped query for the whole page.
     *
     * @param  list<int>  $batchIds
     * @return array<int, int> batch id → coded units; a batch with none is absent
     */
    private function codedCounts(array $batchIds): array
    {
        if ($batchIds === []) {
            return [];
        }

        $counts = [];

        foreach (ProductionUnit::query()->whereIn('production_batch_id', $batchIds)->where('status', ProductionUnitStatus::InProduction->value)
            ->groupBy('production_batch_id')->toBase()->selectRaw('production_batch_id, COUNT(*) as coded')->get() as $row) {
            $counts[(int) $row->production_batch_id] = (int) $row->coded;
        }

        return $counts;
    }

    /** @return Builder<ProductionBatch> the production records in production (batches and pieces), with the filters */
    private function filtered(?int $product, ?int $colour): Builder
    {
        return ProductionBatch::query()
            ->inProduction()
            ->when($product !== null, static fn (Builder $query) => $query->where('product_id', $product))
            ->when($colour !== null, static fn (Builder $query) => $query->where('colour_id', $colour));
    }

    /**
     * What the products have on the shelf, in one query.
     *
     * @param  list<int>  $productIds
     * @return array<int, array<int, array<int, int>>> product id → colour id → size id → units
     */
    private function shelf(array $productIds): array
    {
        $shelf = [];

        if ($productIds === []) {
            return $shelf;
        }

        /** @var Collection<int, ProductSizeStock> $rows */
        $rows = ProductSizeStock::query()->whereIn('product_id', $productIds)->get(['product_id', 'colour_id', 'size_id', 'units']);

        foreach ($rows as $row) {
            $shelf[$row->product_id][$row->colour_id][$row->size_id] = $row->units;
        }

        return $shelf;
    }
}
