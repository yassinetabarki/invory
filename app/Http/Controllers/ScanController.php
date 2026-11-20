<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionUnit;
use App\Models\User;
use App\Services\Production\ProductionUnits;
use App\Services\Production\ScanLookup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The Scan page (INV-15-c, INV-17-i, AC-3 to AC-6, ADR-0024): "Your scans today", and, when opened from a ticket's or a unit label's QR
 * link (`/scan/t/<code>`, `/scan/u/<code>`), that confirm or the reason nothing can move. The links sit behind `auth`, so a guest signs
 * in and comes straight back.
 */
final class ScanController extends Controller
{
    /** The most lines "Your scans today" lists; its count stays exact. */
    public const TODAY_LIMIT = 500;

    public function index(Request $request, ProductionUnits $units): Response
    {
        return $this->page($request, null, null, $units);
    }

    public function show(Request $request, string $code, ScanLookup $lookup, ProductionUnits $units): Response
    {
        // `byCode()` answers a ticket's code (32 characters) and a unit label's (24; `scan.unit`, INV-17-h, AC-2).
        return $this->page($request, $lookup->byCode($code), $lookup->scannedLabel($code), $units);
    }

    /**
     * @param  array{confirm: array<string, mixed>|null, refusal: string|null}|null  $found
     * @param  string|null  $scanned  the code the link opened ("B-0147-04", "B-0147"), also when it can't move (INV-34, AC-5)
     */
    private function page(Request $request, ?array $found, ?string $scanned, ProductionUnits $units): Response
    {
        Gate::authorize('viewAny', ProductionBatch::class);
        $user = $request->user();

        return Inertia::render('scan/index', [
            // Deferred and rescued (INV-17-i, AC-9): the page shows placeholders while it loads; if only this read fails, the rest of the
            // page still shows, the prop is listed in `rescuedProps` and the page offers "Try again".
            'scans_today' => Inertia::defer(
                fn (): array => $user instanceof User ? self::scansToday($user, $units) : ['count' => 0, 'lines' => []],
                rescue: true,
            ),
            'confirm' => $found['confirm'] ?? null,
            'refusal' => $found['refusal'] ?? null,
            'scanned' => $scanned,
        ]);
    }

    /**
     * This member's scans since today 00:00: the exact count, and the newest {@see self::TODAY_LIMIT} as lines, newest first. A unit's
     * line shows its code ("B-0147-04"), a batch's its number; `units` tells them apart.
     *
     * @return array{count: int, lines: list<array{number: string, product: string, to: string, units: int, at: string}>}
     */
    private static function scansToday(User $user, ProductionUnits $units): array
    {
        $scans = static fn () => ProductionBatchMove::query()
            ->where('scanned', true)
            ->where('user_id', $user->id)
            ->where('created_at', '>=', today());

        $moves = $scans()->with(['batch.product', 'unit'])->latest('id')->limit(self::TODAY_LIMIT)->get();
        $startIds = [];

        foreach ($moves as $move) {
            if ($move->unit instanceof ProductionUnit) {
                $startIds[] = $move->unit->start_id;
            }
        }

        $starts = $units->starts($startIds);
        $lines = [];

        foreach ($moves as $move) {
            $lines[] = [
                'number' => $move->unit instanceof ProductionUnit ? $units->labelOf($move->unit, $starts) : $move->batch->label,
                'product' => $move->batch->product->name,
                'to' => (string) $move->to_label,
                'units' => $move->units,
                'at' => $move->created_at->toIso8601String(),
            ];
        }

        return ['count' => $scans()->count(), 'lines' => $lines];
    }
}
