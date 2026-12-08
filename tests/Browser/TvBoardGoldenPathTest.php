<?php

declare(strict_types=1);

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Enums\TvLook;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductRestock;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Pest\Browser\Api\AwaitableWebpage;
use Pest\Browser\Playwright\Context;
use Tests\Browser\Support\GoldenPathStep;
use Tests\Browser\Support\PublicTvPage;

/*
|--------------------------------------------------------------------------
| Golden path of INV-40 (AC-2, AC-3, AC-4, AC-5, AC-10): the board on the TV
|--------------------------------------------------------------------------
|
| On 30 Oct 2026 at 14:32 the TV opens the private link in a clean context with its own clock fixed at that minute. It reads INV-5's
| Progress example (26 units, 7 batches, the three steps), the Amira Ben Salah order with its shelf line, the 38 Put in stock units and
| the two-minute pills. Every word is at least 20 px at 1920, the sizes follow the design, the structure is h1/h2/list and nothing is
| focusable. Then 1440 and 375, and the final narrow cap (A3, 2026-12-08): at 7 steps with 16 batches in one column the board sends
| 3 narrow cards and "and 13 more batches", the just-moved pill on a 4th line, and the whole board must still fit a 1920×1080 screen.
| Runs on RefreshDatabase.
*/

/** One batch history entry, dated in the past by its age in seconds (there is no move factory). */
function tvBoardMove(ProductionBatch $batch, ProductionBatchMoveKind $kind, ?ProductionBatchMoveOutcome $outcome, int $secondsAgo): ProductionBatchMove
{
    $move = new ProductionBatchMove([
        'production_batch_id' => $batch->id,
        'kind' => $kind,
        'outcome' => $outcome,
        'units' => $batch->units,
        'from_label' => null,
        'to_label' => null,
        'scanned' => false,
    ]);
    $move->forceFill([
        'workshop_id' => $batch->workshop_id,
        'created_at' => now()->subSeconds($secondsAgo),
    ])->save();

    return $move;
}

/**
 * Amira Ben Salah's new order: Denim Jacket Indigo `$sizes`, ordered 28 Oct, recorded `$recordedAt`, with a phone, a note and an order
 * delivery city/address that the board must never show.
 *
 * @param  array<string, int>  $sizes
 */
function tvBoardOrder(array $sizes, string $recordedAt): Order
{
    $order = Order::factory()->create([
        'client' => 'Amira Ben Salah',
        'ordered_on' => '2026-10-28',
        'note' => 'Board secret note',
        'delivery_city' => 'Deliveryville',
        'delivery_address' => '1 Secret Street',
    ]);
    Client::query()->whereKey($order->client_id)->update([
        'city' => 'Tunis',
        'phone' => '20 000 999',
        'source' => 'instagram',
    ]);
    $line = OrderLine::factory()->sized($sizes)->create([
        'order_id' => $order->id,
        'product_id' => demoProduct('PRD-JKT-001')->id,
        'position' => 0,
    ]);
    // The example's line is Indigo (the factory would take the product's first colour, Black).
    $line->sizes()->update(['colour_id' => demoColour('IND')->id]);
    $order->forceFill(['created_at' => $recordedAt])->save();

    return $order;
}

/** The board's shell: one h1, a headline, no control (its semantic header is allowed), no app chrome and no PII. */
function tvBoardChrome(): string
{
    return <<<'JS'
    (() => {
        const main = document.querySelector('main');
        if (!main) return 'no main';

        const h1 = document.querySelectorAll('h1');
        if (h1.length !== 1 || h1[0].textContent.trim() !== 'Live production') return 'h1: ' + h1.length + ' ' + h1[0]?.textContent;
        if (!main.textContent.includes('units in production')) return 'no headline';

        const controls = main.querySelectorAll('a,button,input,select,textarea,form,summary,[tabindex]');
        if (controls.length > 0) return 'controls: ' + controls.length;

        const chrome = document.querySelectorAll('aside,nav,[data-sidebar],[data-slot="sidebar"]');
        if (chrome.length > 0) return 'chrome: ' + chrome.length;

        const html = document.documentElement.outerHTML;
        const markers = ['20 000 999', 'Board secret note', 'Deliveryville', '1 Secret Street', 'instagram'];
        const found = markers.filter((marker) => html.includes(marker));

        return found.length === 0 ? 'ok' : 'markers: ' + found.join(', ');
    })()
    JS;
}

/** One h1, an h2 per step and for New orders and Waiting, a list per column and a list item per batch. */
function tvBoardSemantics(): string
{
    return <<<'JS'
    (() => {
        const headings = Array.from(document.querySelectorAll('h2')).map((heading) => heading.textContent.trim());
        const expected = ['In cutting', 'Sewing', 'Finishing', 'New orders', 'Waiting'];

        if (JSON.stringify(headings) !== JSON.stringify(expected)) return 'h2: ' + headings.join('|');
        if (document.querySelectorAll('h1').length !== 1) return 'h1: ' + document.querySelectorAll('h1').length;
        if (document.querySelectorAll('[data-slot="new-orders"] h2').length !== 1 || document.querySelectorAll('[data-slot="waiting"] h2').length !== 1) return 'order heads';

        const steps = Array.from(document.querySelectorAll('[data-slot="step"]'));
        if (steps.length !== 3) return 'steps: ' + steps.length;

        for (const step of steps) {
            if (!step.querySelector('ul')) return 'no list in ' + step.querySelector('h2')?.textContent;
        }

        if (document.querySelectorAll('[data-slot="step"] [data-slot="batch-card"]').length !== 7) return 'batch cards: ' + document.querySelectorAll('[data-slot="step"] [data-slot="batch-card"]').length;
        if (document.querySelectorAll('[data-slot="new-orders"] [data-slot="order-card"]').length !== 1) return 'order cards';

        return 'ok';
    })()
    JS;
}

/** Every visible word is at least 20 px at 1920, and the design's exact sizes are on their hooks. */
function tvBoardTypography(): string
{
    return <<<'JS'
    (async () => {
        const issues = [];
        const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
        const visible = (el) => {
            if (el.closest('.sr-only')) return false;
            if (skip.has(el.tagName)) return false;
            const style = getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
            const rect = el.getBoundingClientRect();

            return rect.width > 0 && rect.height > 0;
        };
        const hasText = (el) => Array.from(el.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '');

        for (const el of document.querySelectorAll('body *')) {
            if (!visible(el) || !hasText(el)) continue;
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < 20) issues.push(el.tagName.toLowerCase() + ' ' + size + 'px "' + el.textContent.trim().slice(0, 20) + '"');
        }

        const exact = (selector, expected, label) => {
            const elements = Array.from(document.querySelectorAll(selector));
            if (elements.length === 0) return issues.push('no ' + label);
            for (const el of elements) {
                const size = parseFloat(getComputedStyle(el).fontSize);
                if (Math.abs(size - expected) > 1) issues.push(label + ' ' + size + 'px');
            }
        };

        exact('[role="status"] span.font-mono', 88, 'headline');
        exact('[data-slot="step"] h2', 36, 'step name');
        exact('[data-slot="product-name"]', 30, 'product name');
        exact('[data-slot="client-name"]', 30, 'client name');
        exact('[data-slot="variant"]', 26, 'colour · size');
        exact('[data-slot="pill"], [data-slot="just-arrived"]', 20, 'pill');

        return issues.length === 0 ? 'ok' : issues.slice(0, 10).join(' | ');
    })()
    JS;
}

/** At 1440×900 the headline keeps its proportion (below 88, above 60) and nothing scrolls sideways. */
function tvBoardProportions(): string
{
    return <<<'JS'
    (async () => {
        const issues = [];

        if (window.innerWidth !== 1440 || window.innerHeight !== 900) issues.push('window ' + window.innerWidth + 'x' + window.innerHeight);
        const headline = document.querySelector('[role="status"] span.font-mono');
        const size = headline ? parseFloat(getComputedStyle(headline).fontSize) : 0;
        if (!(size > 60 && size < 88)) issues.push('headline ' + size);

        const root = document.documentElement;
        if (root.scrollWidth > window.innerWidth) issues.push('root sideways ' + root.scrollWidth + ' > ' + window.innerWidth);
        if (document.body.scrollWidth > window.innerWidth) issues.push('body sideways ' + document.body.scrollWidth + ' > ' + window.innerWidth);

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS;
}

/** At 375×812 the steps and the two zones are one column, the orders below the production, and nothing scrolls sideways. */
function tvBoardPhone(): string
{
    return <<<'JS'
    (async () => {
        const issues = [];

        if (window.innerWidth !== 375 || window.innerHeight !== 812) issues.push('window ' + window.innerWidth + 'x' + window.innerHeight);

        const production = document.querySelector('section[aria-label="Production"]');
        const orders = document.querySelector('section[aria-label="Orders"]');
        if (!production || !orders) {
            issues.push('no zones');
        } else if (!(orders.getBoundingClientRect().top >= production.getBoundingClientRect().bottom - 1)) {
            issues.push('orders are beside production');
        }

        const stepGrid = production?.querySelector('[data-slot="step"]')?.parentElement;
        const columns = stepGrid ? getComputedStyle(stepGrid).gridTemplateColumns.split(' ').filter(Boolean) : [];
        if (columns.length !== 1) issues.push('step columns ' + columns.length);

        const root = document.documentElement;
        if (root.scrollWidth > window.innerWidth) issues.push('root sideways ' + root.scrollWidth + ' > ' + window.innerWidth);
        if (document.body.scrollWidth > window.innerWidth) issues.push('body sideways ' + document.body.scrollWidth + ' > ' + window.innerWidth);

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS;
}

/**
 * The final narrow cap (A3, 2026-12-08; PO 2026-12-09): 7 steps, a step name on two lines, 16 batches in one column → 3 narrow cards
 * and "and 13 more batches", one just-moved/just-started pill on a fourth line, 7 cards in the whole path. The card is 96 px at 5–6
 * steps (108–118 with the pill) and 130 px at 7 (142 with the pill), because line 3 wraps; up to 162 px when all three cards carry the
 * pill (accepted). At 1920×1080 the whole board must still fit the screen.
 */
function tvBoardHeightGuard(): string
{
    return <<<'JS'
    (async () => {
        const issues = [];

        if (window.innerWidth !== 1920 || window.innerHeight !== 1080) issues.push('window ' + window.innerWidth + 'x' + window.innerHeight);

        const steps = Array.from(document.querySelectorAll('[data-slot="step"]'));
        if (steps.length !== 7) issues.push('steps ' + steps.length);

        const cutting = steps.find((step) => step.querySelector('h2')?.textContent.trim() === 'In cutting');
        if (!cutting) {
            issues.push('no In cutting');
        } else {
            const cards = Array.from(cutting.querySelectorAll('[data-slot="batch-card"]'));
            if (cards.length !== 3) issues.push('In cutting cards ' + cards.length);
            if (cards.some((card) => card.getAttribute('data-narrow') !== 'true')) issues.push('not every card is narrow');
            if (cards.some((card) => card.getAttribute('data-compact') === 'true')) issues.push('a narrow card is compact');
            if (!cutting.textContent.includes('and 13 more batches')) issues.push('no and 13 more batches');

            const heights = cards.map((card) => Math.round(card.getBoundingClientRect().height));
            const pill = cutting.querySelector('[data-slot="pill"]');
            const pillCard = pill?.closest('[data-slot="batch-card"]');
            const pillHeight = pillCard ? Math.round(pillCard.getBoundingClientRect().height) : 0;
            if (pill === null) {
                issues.push('no Just moved / Just started card in In cutting');
            } else if (pillHeight < 108 || pillHeight > 162) {
                issues.push('the pill card is ' + pillHeight + 'px, not 108–162');
            }
            if (heights.some((height) => height < 96)) issues.push('a narrow card is under 96: ' + heights.join(','));
            if (heights.some((height) => height > 162)) issues.push('a narrow card is taller than 162: ' + heights.join(',') + ' (scroll ' + document.documentElement.scrollHeight + ' / inner ' + window.innerHeight + ')');
        }

        const hand = Array.from(document.querySelectorAll('[data-slot="step"] h2')).find((heading) => heading.textContent.trim() === 'Hand finishing');
        if (!hand) {
            issues.push('no Hand finishing');
        } else {
            const style = getComputedStyle(hand);
            const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
            if (hand.getBoundingClientRect().height < line * 1.5) issues.push('Hand finishing does not wrap (' + Math.round(hand.getBoundingClientRect().height) + 'px)');
        }

        if (document.querySelectorAll('[data-narrow="true"]').length !== 7) issues.push('total narrow cards ' + document.querySelectorAll('[data-narrow="true"]').length);
        if (document.querySelectorAll('[data-compact="true"]').length !== 0) issues.push('compact cards ' + document.querySelectorAll('[data-compact="true"]').length);
        if (document.querySelectorAll('[data-slot="photo"]').length !== 0) issues.push('photos ' + document.querySelectorAll('[data-slot="photo"]').length);

        const root = document.documentElement;
        if (root.scrollHeight > window.innerHeight + 1) issues.push('vertical scroll ' + root.scrollHeight + ' > ' + window.innerHeight);
        if (document.body.scrollHeight > window.innerHeight + 1) issues.push('body vertical scroll ' + document.body.scrollHeight + ' > ' + window.innerHeight);
        if (root.scrollWidth > window.innerWidth) issues.push('sideways ' + root.scrollWidth + ' > ' + window.innerWidth);
        if (document.body.scrollWidth > window.innerWidth) issues.push('body sideways ' + document.body.scrollWidth + ' > ' + window.innerWidth);

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS;
}

/** The 4-step normal state: 4 steps and the 2-card cap, so In cutting shows 2 cards and "and 1 more batch". */
function tvBoardFourStepState(): string
{
    return <<<'JS'
    (async () => {
        const issues = [];
        const steps = Array.from(document.querySelectorAll('[data-slot="step"]'));
        if (steps.length !== 4) issues.push('steps ' + steps.length);

        const cutting = steps.find((step) => step.querySelector('h2')?.textContent.trim() === 'In cutting');
        if (!cutting) {
            issues.push('no In cutting');
        } else {
            const cards = cutting.querySelectorAll('[data-slot="batch-card"]');
            if (cards.length !== 2) issues.push('In cutting cards ' + cards.length);
            if (!cutting.textContent.includes('and 1 more batch')) issues.push('no and 1 more batch');
        }

        if (document.querySelectorAll('[data-slot="batch-card"]').length !== 5) issues.push('total cards ' + document.querySelectorAll('[data-slot="batch-card"]').length);
        if (document.querySelectorAll('[data-compact="true"]').length !== 0) issues.push('compact cards');
        if (document.querySelectorAll('[data-narrow="true"]').length !== 0) issues.push('narrow cards');
        if (document.querySelectorAll('[data-slot="photo"]').length < 1) issues.push('no photo cards');

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS;
}

/** The 3- or 4-step compact state: one column over five batches → 3 compact cards, "and 13 more batches", 7 cards in the path. */
function tvBoardCompactState(int $steps): string
{
    return str_replace('__STEPS__', (string) $steps, <<<'JS'
    (async () => {
        const issues = [];
        const steps = Array.from(document.querySelectorAll('[data-slot="step"]'));
        if (steps.length !== __STEPS__) issues.push('steps ' + steps.length);

        const cutting = steps.find((step) => step.querySelector('h2')?.textContent.trim() === 'In cutting');
        if (!cutting) {
            issues.push('no In cutting');
        } else {
            const cards = Array.from(cutting.querySelectorAll('[data-slot="batch-card"]'));
            if (cards.length !== 3) issues.push('In cutting cards ' + cards.length);
            if (cards.some((card) => card.getAttribute('data-compact') !== 'true')) issues.push('not every card is compact');
            if (!cutting.textContent.includes('and 13 more batches')) issues.push('no and 13 more batches');
        }

        if (document.querySelectorAll('[data-compact="true"]').length !== 7) issues.push('total compact cards ' + document.querySelectorAll('[data-compact="true"]').length);
        if (document.querySelectorAll('[data-narrow="true"]').length !== 0) issues.push('narrow cards');
        if (document.querySelectorAll('[data-slot="photo"]').length !== 0) issues.push('photos');

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS);
}

/** The board's real geometry, for the height decisions (tech-lead, 2026-12-08). */
function tvBoardMeasure(): string
{
    return <<<'JS'
    (async () => {
        try {
            await document.fonts.ready;
        } catch (error) {}

        const box = (el) => {
            const r = el.getBoundingClientRect();
            return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) };
        };
        const steps = [...document.querySelectorAll('[data-slot="step"]')].map((step) => {
            const cards = [...step.querySelectorAll('[data-slot="batch-card"]')];
            return {
                name: step.querySelector('h2')?.textContent.trim(),
                ...box(step),
                headHeight: Math.round(step.querySelector('h2').getBoundingClientRect().height),
                cards: cards.length,
                cardHeights: cards.map((card) => Math.round(card.getBoundingClientRect().height)),
                cardWidth: cards.length > 0 ? Math.round(cards[0].getBoundingClientRect().width) : null,
                compact: cards.length > 0 ? cards[0].getAttribute('data-compact') : null,
                more: step.querySelector('[data-slot="more-batches"]')?.textContent.trim() ?? null,
            };
        });
        const grid = document.querySelector('[data-slot="step"]')?.parentElement;

        return {
            viewport: [window.innerWidth, window.innerHeight],
            scrollHeight: document.documentElement.scrollHeight,
            bodyScrollHeight: document.body.scrollHeight,
            header: box(document.querySelector('header')),
            grid: grid ? box(grid) : null,
            orders: box(document.querySelector('[data-slot="orders-zone"]')),
            steps,
        };
    })()
    JS;
}

/** The whole board fits the TV: no unintended vertical scroll and no sideways scroll (the permanent height guard, 2026-12-08). */
function tvBoardFits(): string
{
    return <<<'JS'
    (() => {
        const root = document.documentElement;
        if (root.scrollHeight > window.innerHeight + 1) return 'vertical scroll ' + root.scrollHeight + ' > ' + window.innerHeight;
        if (document.body.scrollHeight > window.innerHeight + 1) return 'body vertical scroll ' + document.body.scrollHeight + ' > ' + window.innerHeight;
        if (root.scrollWidth > window.innerWidth) return 'sideways ' + root.scrollWidth + ' > ' + window.innerWidth;
        if (document.body.scrollWidth > window.innerWidth) return 'body sideways ' + document.body.scrollWidth + ' > ' + window.innerWidth;

        return 'ok';
    })()
    JS;
}

/**
 * The example board plus optional extra steps and batches, for the height measurements (tech-lead, 2026-12-08). The order and the
 * restocks match the example test, so the orders zone is the real one.
 *
 * @return array{0: AwaitableWebpage, 1: Context}
 */
function tvBoardMeasurementPage($test, int $steps, int $extraCutting): array
{
    $example = progressExample($test);
    $user = $example['user'];
    $jacket = $example['jacket'];
    $batches = $example['batches'];

    $test->travelTo(CarbonImmutable::parse('2026-10-30 14:32:00'));

    if ($steps === 4) {
        ProductionPhase::factory()->create(['name' => 'Pressing', 'position' => 3]);
    }

    setShelf($jacket, ['Indigo' => ['S' => 2, 'M' => 0]]);

    $stock = tvBoardMove($batches['B-0148'], ProductionBatchMoveKind::Stock, null, 3600);

    foreach ([34, 4] as $units) {
        ProductRestock::factory()->create(['workshop_id' => $user->workshop_id, 'units' => $units])
            ->forceFill(['production_batch_move_id' => $stock->id])->save();
    }

    tvBoardMove($batches['B-0148'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 90);
    tvBoardMove($batches['B-0150'], ProductionBatchMoveKind::Start, null, 90);

    tvBoardOrder(['S' => 1, 'M' => 1], '2026-10-30 14:31:00');

    if ($extraCutting > 0) {
        foreach (range(1, $extraCutting) as $ignored) {
            ProductionBatch::factory()->create([
                'product_id' => $jacket->id,
                'phase_id' => null,
                'phase_since' => '2026-10-30',
            ]);
        }
    }

    $link = app(ManageTvLink::class)->create($user, TvLook::Dark);

    $page = visit('/login');
    $origin = PublicTvPage::origin($page->url());
    $path = route('tv.show', ['token' => $link->token], false);

    return PublicTvPage::cleanContext(
        $page->page()->context()->browser(),
        $origin.$path,
        '2026-10-30T14:32:00Z',
    );
}

/**
 * The 7-step narrow board: the example plus four phases and 13 more In cutting batches (16 batches → 3 cards + 13 more), with a
 * Start pill on the first `$pills` of the three In cutting cards (1 for the normal guard, 3 for the 2-minute all-pill edge).
 *
 * @return array{0: AwaitableWebpage, 1: Context}
 */
function tvBoardNarrowPage($test, int $pills): array
{
    $example = progressExample($test);
    $user = $example['user'];
    $jacket = $example['jacket'];
    $batches = $example['batches'];

    $test->travelTo(CarbonImmutable::parse('2026-10-30 14:32:00'));

    // In cutting + six phases: 7 steps, so the columns narrow and one step name takes two lines.
    foreach ([[3, 'Pressing'], [4, 'Packing'], [5, 'Hand finishing'], [6, 'Shipping']] as [$position, $name]) {
        ProductionPhase::factory()->create(['name' => $name, 'position' => $position]);
    }

    // 3 example batches + 13 new ones = 16 in In cutting: the server sends 3 cards and leaves 13 in more.
    foreach (range(1, 13) as $ignored) {
        ProductionBatch::factory()->create([
            'product_id' => $jacket->id,
            'phase_id' => null,
            'phase_since' => '2026-10-30',
        ]);
    }

    $cutting = [$batches['B-0150'], $batches['B-0151'], $batches['B-0152']];

    foreach (array_slice($cutting, 0, $pills) as $batch) {
        tvBoardMove($batch, ProductionBatchMoveKind::Start, null, 90);
    }

    $link = app(ManageTvLink::class)->create($user, TvLook::Dark);

    $page = visit('/login');
    $origin = PublicTvPage::origin($page->url());
    $path = route('tv.show', ['token' => $link->token], false);

    return PublicTvPage::cleanContext(
        $page->page()->context()->browser(),
        $origin.$path,
        '2026-10-30T14:32:00Z',
    );
}

/**
 * The 7-step board with the 16 batches in the wrapped-name column: 16 in Hand finishing (3 cards + 13 more, a 120-unit first card),
 * with a Forward pill on the first `$pills` of the three shown cards (1 for the normal state, 3 for the all-pill edge). The step name
 * wraps to two lines, so this measures the busy wrapped-name column the In-cutting guard does not cover.
 *
 * @return array{0: AwaitableWebpage, 1: Context}
 */
function tvBoardBusyNarrowPage($test, int $pills): array
{
    $example = progressExample($test);
    $user = $example['user'];
    $jacket = $example['jacket'];

    $test->travelTo(CarbonImmutable::parse('2026-10-30 14:32:00'));

    $hand = ProductionPhase::factory()->create(['name' => 'Hand finishing', 'position' => 5]);

    foreach ([[3, 'Pressing'], [4, 'Packing'], [6, 'Shipping']] as [$position, $name]) {
        ProductionPhase::factory()->create(['name' => $name, 'position' => $position]);
    }

    $busy = [];

    foreach (range(1, 16) as $i) {
        $busy[] = ProductionBatch::factory()->create([
            'product_id' => $jacket->id,
            'phase_id' => $hand->id,
            'phase_since' => '2026-10-30',
            'units' => $i === 1 ? 120 : 4,
        ]);
    }

    foreach (array_slice($busy, 0, $pills) as $batch) {
        tvBoardMove($batch, ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 90);
    }

    $link = app(ManageTvLink::class)->create($user, TvLook::Dark);

    $page = visit('/login');
    $origin = PublicTvPage::origin($page->url());
    $path = route('tv.show', ['token' => $link->token], false);

    return PublicTvPage::cleanContext(
        $page->page()->context()->browser(),
        $origin.$path,
        '2026-10-30T14:32:00Z',
    );
}

/**
 * The page edges at 1920: the main's outer padding, the header's bottom padding and the grid's top margin (PO 2026-12-09: 24/12/32
 * at 5–7 steps, 40/24/40 at 1–4).
 */
function tvBoardSpacing(int $page, int $header, int $grid): string
{
    return str_replace(
        ['__PAGE__', '__HEADER__', '__GRID__'],
        [(string) $page, (string) $header, (string) $grid],
        <<<'JS'
        (() => {
            const main = document.querySelector('main');
            const header = document.querySelector('header');
            const production = document.querySelector('section[aria-label="Production"]');
            const grid = production?.parentElement;
            if (!main || !header || !grid) return 'no page edges';

            const near = (value, expected) => Math.abs(value - expected) <= 1;
            const page = parseFloat(getComputedStyle(main).paddingBottom);
            const head = parseFloat(getComputedStyle(header).paddingBottom);
            const top = parseFloat(getComputedStyle(grid).marginTop);

            if (!near(page, __PAGE__)) return 'page padding ' + page;
            if (!near(head, __HEADER__)) return 'header padding ' + head;
            if (!near(top, __GRID__)) return 'grid margin ' + top;

            return 'ok';
        })()
        JS,
    );
}

/**
 * The permanent busy guard (PO 2026-12-09): 7 steps, 16 batches in the wrapped-name "Hand finishing" column → 3 narrow cards +
 * "and 13 more batches", a 120-unit first card and 1 or 3 pills. The content bottom, every card (≤162) and the width must fit
 * 1920×1080.
 */
function tvBoardBusyGuard(int $pills): string
{
    return str_replace('__PILLS__', (string) $pills, <<<'JS'
    (async () => {
        const issues = [];

        if (window.innerWidth !== 1920 || window.innerHeight !== 1080) issues.push('window ' + window.innerWidth + 'x' + window.innerHeight);

        const steps = Array.from(document.querySelectorAll('[data-slot="step"]'));
        if (steps.length !== 7) issues.push('steps ' + steps.length);

        const hand = steps.find((step) => step.querySelector('h2')?.textContent.trim() === 'Hand finishing');
        if (!hand) {
            issues.push('no Hand finishing');
        } else {
            const cards = Array.from(hand.querySelectorAll('[data-slot="batch-card"]'));
            if (cards.length !== 3) issues.push('Hand finishing cards ' + cards.length);
            if (cards.some((card) => card.getAttribute('data-narrow') !== 'true')) issues.push('not every busy card is narrow');
            if (!hand.textContent.includes('and 13 more batches')) issues.push('no and 13 more batches');
            if (!cards[0]?.textContent.includes('120 units')) issues.push('no 120-unit first card');

            const pills = hand.querySelectorAll('[data-slot="pill"]').length;
            if (pills !== __PILLS__) issues.push('Hand finishing pills ' + pills);

            const heading = hand.querySelector('h2');
            const style = getComputedStyle(heading);
            const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
            if (heading.getBoundingClientRect().height < line * 1.5) issues.push('Hand finishing name does not wrap');

            const heights = cards.map((card) => Math.round(card.getBoundingClientRect().height));
            if (heights.some((height) => height > 162)) issues.push('busy card taller than 162: ' + heights.join(','));
        }

        const cards = Array.from(document.querySelectorAll('[data-slot="step"] [data-slot="batch-card"]'));
        if (cards.length !== 10) issues.push('total cards ' + cards.length);
        if (cards.some((card) => card.getAttribute('data-narrow') !== 'true')) issues.push('not every card is narrow');
        if (document.querySelectorAll('[data-compact="true"]').length !== 0) issues.push('compact cards');
        if (document.querySelectorAll('[data-slot="photo"]').length !== 0) issues.push('photos');
        if (cards.some((card) => Math.round(card.getBoundingClientRect().height) > 162)) issues.push('a card is taller than 162');

        const main = document.querySelector('main');
        const production = document.querySelector('section[aria-label="Production"]');
        const orders = document.querySelector('section[aria-label="Orders"]');
        if (!main || !production || !orders) {
            issues.push('no zones');
        } else {
            const pad = parseFloat(getComputedStyle(main).paddingBottom);
            const contentBottom = Math.round(Math.max(production.getBoundingClientRect().bottom, orders.getBoundingClientRect().bottom) + pad);
            if (contentBottom > window.innerHeight) issues.push('content ' + contentBottom + ' > ' + window.innerHeight);
        }

        const root = document.documentElement;
        if (root.scrollHeight > window.innerHeight + 1) issues.push('vertical scroll ' + root.scrollHeight + ' > ' + window.innerHeight);
        if (document.body.scrollHeight > window.innerHeight + 1) issues.push('body vertical scroll ' + document.body.scrollHeight + ' > ' + window.innerHeight);
        if (root.scrollWidth > window.innerWidth) issues.push('sideways ' + root.scrollWidth + ' > ' + window.innerWidth);
        if (document.body.scrollWidth > window.innerWidth) issues.push('body sideways ' + document.body.scrollWidth + ' > ' + window.innerWidth);

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS);
}

/** After a Tab press: nothing on the board took focus. */
function tvBoardNothingFocused(): string
{
    return <<<'JS'
    (() => {
        const active = document.activeElement;
        if (active === null || active === document.body || active === document.documentElement) return 'ok';

        return 'focused: ' + active.tagName + ' ' + (active.textContent ?? '').trim().slice(0, 20);
    })()
    JS;
}

it('reads the whole live board on the TV at 1920, 1440 and 375', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    $example = progressExample($this);
    $user = $example['user'];
    $jacket = $example['jacket'];
    $batches = $example['batches'];

    $this->travelTo(CarbonImmutable::parse('2026-10-30 14:32:00'));

    // Her own shelf for the order's line: Indigo S 2, Indigo M nothing.
    setShelf($jacket, ['Indigo' => ['S' => 2, 'M' => 0]]);

    // The day's Put in stock, from production: 34 + 4 = 38, both naming their Stock move.
    $stock = tvBoardMove($batches['B-0148'], ProductionBatchMoveKind::Stock, null, 3600);

    foreach ([34, 4] as $units) {
        ProductRestock::factory()->create(['workshop_id' => $user->workshop_id, 'units' => $units])
            ->forceFill(['production_batch_move_id' => $stock->id])->save();
    }

    // The two-minute pills: B-0148 moved in Finishing, B-0150 started In cutting, both 90 s ago.
    tvBoardMove($batches['B-0148'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 90);
    tvBoardMove($batches['B-0150'], ProductionBatchMoveKind::Start, null, 90);

    // Amira Ben Salah, Tunis, ordered 28 Oct, recorded today at 14:31, Denim Jacket Indigo S 1 · M 1.
    tvBoardOrder(['S' => 1, 'M' => 1], '2026-10-30 14:31:00');

    $link = app(ManageTvLink::class)->create($user, TvLook::Dark);

    $page = visit('/login');
    $origin = PublicTvPage::origin($page->url());
    $path = route('tv.show', ['token' => $link->token], false);

    [$clean, $context] = PublicTvPage::cleanContext(
        $page->page()->context()->browser(),
        $origin.$path,
        '2026-10-30T14:32:00Z',
    );

    try {
        GoldenPathStep::run('board: the header, the steps, the cards and the orders', function () use ($clean) {
            $clean->assertSee('26 units in production');
            $clean->assertSee('7 batches · 2 products · oldest since 25 Oct 2026');
            $clean->assertSee('Put in stock today');
            $clean->assertSee('38 units');
            $clean->assertSee('Fri 30 Oct 2026');
            $clean->assertSee('14:32');
            $clean->assertSee('Updated just now');

            $clean->assertSee('In cutting');
            $clean->assertSee('Sewing');
            $clean->assertSee('Finishing');
            $clean->assertSee('7 units · 3 batches');
            $clean->assertSee('15 units · 3 batches');
            $clean->assertSee('4 units · 1 batch');

            foreach (['B-0146', 'B-0147', 'B-0148', 'B-0149', 'B-0150', 'B-0151', 'B-0152'] as $number) {
                $clean->assertSee($number);
            }

            $clean->assertSee('Denim Jacket');
            $clean->assertSee('Indigo · M');
            $clean->assertSee('4 units');
            $clean->assertSee('5 days');
            $clean->assertSee('1 day');
            $clean->assertSee('Just started');
            $clean->assertSee('Just moved');

            $clean->assertSee('New orders');
            $clean->assertSee('1 in 48 h · 2 units');
            $clean->assertSee('Amira Ben Salah');
            $clean->assertSee('Tunis');
            $clean->assertSee('Denim Jacket · Indigo S 1 · M 1');
            $clean->assertSee('Ordered 28 Oct · recorded today 14:31 · waiting 2 days');
            $clean->assertSee('On the shelf: 1 of 2 units');
            $clean->assertSee('Just arrived');
            $clean->assertSee('Waiting');
            $clean->assertSee('0 older orders');
            $clean->assertSee('No older order is waiting.');
        }, $clean);

        GoldenPathStep::run('board: structure, no chrome and no PII', function () use ($clean) {
            $clean->assertScript(tvBoardChrome(), 'ok');
            $clean->assertScript(tvBoardSemantics(), 'ok');
            $clean->assertDontSee('20 000 999');
            $clean->assertDontSee('Board secret note');
            $clean->assertDontSee('Deliveryville');
            $clean->assertDontSee('1 Secret Street');
        }, $clean);

        GoldenPathStep::run('1920×1080: every word is at least 20 px at its design size', function () use ($clean) {
            $clean->resize(1920, 1080);
            $clean->assertScript(tvBoardTypography(), 'ok');
            $clean->assertScript(PublicTvPage::noSideways(), 'ok');
        }, $clean);

        GoldenPathStep::run('1920×1080: the example board fits the screen', function () use ($clean) {
            $clean->resize(1920, 1080);
            $clean->assertScript(tvBoardSpacing(40, 24, 40), 'ok');
            $clean->assertScript(tvBoardFits(), 'ok');
            file_put_contents('/tmp/opencode/tv-example-3step.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        }, $clean);

        GoldenPathStep::run('1920×1080: nothing is focusable and Tab leaves nothing focused', function () use ($clean) {
            $clean->page()->keyDown('Tab');
            $clean->page()->keyUp('Tab');
            $clean->assertScript(tvBoardNothingFocused(), 'ok');
        }, $clean);

        GoldenPathStep::run('1440×900: the same proportions and no sideways scroll', function () use ($clean) {
            $clean->resize(1440, 900);
            $clean->assertScript(tvBoardProportions(), 'ok');
        }, $clean);

        GoldenPathStep::run('375×812: one column and no sideways scroll', function () use ($clean) {
            $clean->resize(375, 812);
            $clean->assertScript(tvBoardPhone(), 'ok');
        }, $clean);

        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('fits the 7-step board with its 3 narrow cards and 13 more batches on the 1920×1080 screen', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardNarrowPage($this, 1);

    try {
        GoldenPathStep::run('narrow board: 3 narrow cards and 13 more in In cutting', function () use ($clean) {
            $clean->assertSee('and 13 more batches');
            $clean->assertSee('Hand finishing');

            $clean->resize(1920, 1080);
            $clean->assertScript(tvBoardHeightGuard(), 'ok');
            file_put_contents('/tmp/opencode/tv-7step-narrow-16.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
            $clean->assertNoJavaScriptErrors();
        }, $clean);
    } finally {
        $context->close();
    }
});

it('measures the 7-step narrow board with all three pills at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardNarrowPage($this, 3);

    try {
        $clean->assertSee('and 13 more batches');
        $clean->resize(1920, 1080);
        // The page itself must fit; the guard below then decides the card ceiling.
        $clean->assertScript(tvBoardFits(), 'ok');
        file_put_contents('/tmp/opencode/tv-7step-narrow-3pill.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertScript(tvBoardHeightGuard(), 'ok');
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('guards the busy wrapped-name column with one pill at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardBusyNarrowPage($this, 1);

    try {
        $clean->assertSee('120 units');
        $clean->assertSee('and 13 more batches');
        $clean->assertSee('Hand finishing');
        $clean->resize(1920, 1080);
        $clean->assertScript(tvBoardSpacing(24, 12, 32), 'ok');
        file_put_contents('/tmp/opencode/tv-busy-hand-normal.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertScript(tvBoardBusyGuard(1), 'ok');
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('guards the busy wrapped-name column with all three pills at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardBusyNarrowPage($this, 3);

    try {
        $clean->assertSee('120 units');
        $clean->assertSee('and 13 more batches');
        $clean->assertSee('Hand finishing');
        $clean->resize(1920, 1080);
        $clean->assertScript(tvBoardSpacing(24, 12, 32), 'ok');
        file_put_contents('/tmp/opencode/tv-busy-hand-3pill.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertScript(tvBoardBusyGuard(3), 'ok');
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('fits the 4-step normal-card board at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardMeasurementPage($this, 4, 0);

    try {
        $clean->resize(1920, 1080);
        $clean->assertScript(tvBoardFourStepState(), 'ok');
        $clean->assertScript(tvBoardFits(), 'ok');
        file_put_contents('/tmp/opencode/tv-4step-normal.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('measures the 3-step compact board with 16 batches at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardMeasurementPage($this, 3, 13);

    try {
        $clean->resize(1920, 1080);
        $clean->assertScript(tvBoardCompactState(3), 'ok');
        $clean->assertScript(tvBoardFits(), 'ok');
        file_put_contents('/tmp/opencode/tv-3step-compact-16.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});

it('measures the 4-step compact board with 16 batches at 1920×1080', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    [$clean, $context] = tvBoardMeasurementPage($this, 4, 13);

    try {
        $clean->resize(1920, 1080);
        $clean->assertScript(tvBoardCompactState(4), 'ok');
        $clean->assertScript(tvBoardFits(), 'ok');
        file_put_contents('/tmp/opencode/tv-4step-compact-16.json', json_encode($clean->script(tvBoardMeasure()), JSON_PRETTY_PRINT));
        $clean->assertNoJavaScriptErrors();
    } finally {
        $context->close();
    }
});
