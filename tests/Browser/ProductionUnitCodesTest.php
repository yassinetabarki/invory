<?php

declare(strict_types=1);

use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\ProductSizeStock;
use App\Models\User;
use App\Services\Production\ProductionUnits;
use Database\Seeders\DemoCatalogSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Browser\Support\GoldenPathStep;

/*
|--------------------------------------------------------------------------
| Golden path of INV-17 (AC-1, AC-4, AC-7, AC-10) and INV-34 (AC-1, AC-3, AC-4, AC-5, AC-6): unit codes, scanned at once
|--------------------------------------------------------------------------
|
| A signed-in user starts Indigo M 3 of the Denim Jacket with the tick "Also print a QR code for each unit" (3 unit labels, the two
| print boxes), then opens the Scan page for the first time on that device: the switch is On. Typing a unit's code moves it at once
| (no confirm), a second unit joins the batch already in Sewing, that batch moves on to Finishing by its ticket's number, and a unit
| typed at the last phase is put in stock (the shelf for Indigo M reads 1, one restock "From production", "See the restock"). A unit
| label's link opened directly moves it on arrival with its toast; opening it again within 2 minutes asks first, with the warning, and
| nothing moves. Turning the switch Off is announced, kept after a reload, and brings the confirm back. Then, at 375 px and 320 px,
| the Scan page and Progress don't scroll sideways and the Scan page's Find button and switch row are at least 44 px tall. The camera
| is not driven: every code is typed, and the print tabs are not followed. Runs on the throwaway database of RefreshDatabase.
*/

/**
 * AC-10: at `$width` px nothing scrolls sideways, and (on the Scan page) the switch row and Find are at least 44 px tall. The layout
 * needs a moment after a resize or a navigation, so it re-reads for up to two seconds. Returns "ok", or the problems found.
 */
function unitCodesFitPhone(int $width, bool $scan): string
{
    return str_replace(['__WIDTH__', '__SCAN__'], [(string) $width, $scan ? 'true' : 'false'], <<<'JS'
    (async () => {
        const measure = () => {
            const issues = [];
            const root = document.documentElement;
            const tall = (el, name) => {
                if (!el) issues.push('no ' + name);
                else if (el.getBoundingClientRect().height < 44) issues.push(name + ' is ' + el.getBoundingClientRect().height + ' px tall');
            };

            if (window.innerWidth !== __WIDTH__) issues.push('the window is ' + window.innerWidth + ' px wide');
            if (root.scrollWidth > window.innerWidth) issues.push('the page scrolls sideways: ' + root.scrollWidth + ' > ' + window.innerWidth);
            if (document.body.scrollWidth > window.innerWidth) issues.push('the body scrolls sideways: ' + document.body.scrollWidth + ' > ' + window.innerWidth);

            if (__SCAN__) {
                tall(document.querySelector('label[for="fast-scan"]'), 'the switch row');
                tall(Array.from(document.querySelectorAll('button[type="submit"]')).find((el) => el.textContent.trim() === 'Find'), 'Find');
            }

            return issues;
        };

        let issues = measure();
        for (let attempt = 0; attempt < 20 && issues.length > 0; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            issues = measure();
        }

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS);
}

/**
 * INV-34 AC-4: the just-moved confirm, as the phone's sheet, has its title, its warning and both buttons inside the window, and the
 * keyboard is on its title. The sheet slides in, so it re-reads for up to two seconds. Returns "ok", or the problems found.
 */
function justMovedConfirmFitsPhone(int $width, int $height): string
{
    return str_replace(['__WIDTH__', '__HEIGHT__'], [(string) $width, (string) $height], <<<'JS'
    (async () => {
        const measure = () => {
            const issues = [];
            const dialog = document.querySelector('[role="dialog"]');

            if (!dialog) return ['no confirm'];
            if (window.innerWidth !== __WIDTH__ || window.innerHeight !== __HEIGHT__) issues.push('the window is ' + window.innerWidth + ' x ' + window.innerHeight);

            const inside = (el, name) => {
                if (!el) return issues.push('no ' + name);
                const box = el.getBoundingClientRect();
                if (box.top < 0 || box.bottom > window.innerHeight) issues.push(name + ' is out of view: ' + Math.round(box.top) + ' to ' + Math.round(box.bottom));
            };
            const title = dialog.querySelector('[data-slot="sheet-title"]');
            const buttons = Array.from(dialog.querySelectorAll('button'));

            inside(title, 'the title');
            inside(dialog.querySelector('[role="status"]'), 'the warning');
            inside(buttons.find((el) => el.textContent.trim().startsWith('Move ')), 'the move button');
            inside(buttons.find((el) => el.textContent.trim() === 'Not now'), 'Not now');
            if (title && document.activeElement !== title) issues.push('the keyboard is not on the title');

            return issues;
        };

        let issues = measure();
        for (let attempt = 0; attempt < 20 && issues.length > 0; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            issues = measure();
        }

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS);
}

it('starts a batch with unit codes, moves two units by typing their codes and puts one in stock', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    $this->seed(DemoCatalogSeeder::class);
    $user = User::factory()->create();
    $sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);

    // The Denim Jacket in Indigo only, nothing on the shelf, with the demo materials for 112 units.
    $jacket = demoProduct('PRD-JKT-001');
    $jacket->colours()->sync([demoColour('IND')->id => ['workshop_id' => $jacket->workshop_id]]);
    ProductSizeStock::query()->where('product_id', $jacket->id)->delete();

    $page = visit('/login');
    $browser = $page->page();
    $label = fn (ProductionUnit $unit): string => app(ProductionUnits::class)->label($unit);
    // assertSee doesn't wait: after a click or a visit, wait for the text (first match visible), then assert.
    $see = fn (string $text) => $browser->getByText($text)->first()->waitFor();

    GoldenPathStep::run('sign in', function () use ($page, $browser, $user) {
        $page->resize(1280, 900);
        $browser->getByLabel('Email address', true)->fill($user->email);
        $browser->getByLabel('Password', true)->fill('password');
        $browser->getByRole('button', ['name' => 'Log in', 'exact' => true])->click();
        $page->assertPathIs('/dashboard');
    }, $page);

    GoldenPathStep::run('progress: start Indigo M 3 with a QR code for each unit', function () use ($page, $browser, $see) {
        $page->navigate(route('progress.index', absolute: false));
        $browser->getByRole('button', ['name' => 'Start batch', 'exact' => true])->first()->click();

        $window = $browser->getByRole('dialog', ['name' => 'Start batch', 'exact' => true]);
        $window->getByRole('combobox', ['name' => 'Product'])->click();
        $browser->getByPlaceholder('Search products')->fill('Denim Jacket');
        $browser->getByRole('option', ['name' => 'Denim Jacket'])->first()->click();

        $window->getByRole('textbox', ['name' => 'Indigo M', 'exact' => true])->fill('3');
        $page->assertSee('Total 3 units · 1 batch (Indigo M 3)');
        expect($window->getByRole('checkbox', ['name' => 'Also print a QR code for each unit', 'exact' => true])->isChecked())->toBeFalse();

        $window->getByRole('checkbox', ['name' => 'Also print a QR code for each unit', 'exact' => true])->check();
        $page->assertSee('Total 3 units · 1 batch (Indigo M 3) · 3 unit labels');

        $window->getByRole('button', ['name' => 'Start batch', 'exact' => true])->click();
        $see('1 batch started');
        $page->assertSee('1 batch started')->assertSee('3 units of Denim Jacket started. Materials taken out of stock.')
            ->assertSee('1 ticket to print')->assertSee('3 unit labels to print');

        // The buttons open their own tabs: they are there, and not followed.
        expect($window->getByRole('button', ['name' => 'Print ticket', 'exact' => true])->isVisible())->toBeTrue()
            ->and($window->getByRole('button', ['name' => 'Print 3 unit labels', 'exact' => true])->isVisible())->toBeTrue();
        $window->getByRole('button', ['name' => 'Done', 'exact' => true])->click();
    }, $page);

    $start = ProductionBatch::query()->firstOrFail();
    $units = ProductionUnit::query()->orderBy('number')->get();

    GoldenPathStep::run('database: one batch In cutting with three coded units', function () use ($start, $units, $label) {
        expect([$start->units, $start->phase_id])->toBe([3, null])
            ->and($units)->toHaveCount(3)
            ->and($units->every(fn (ProductionUnit $unit): bool => $unit->production_batch_id === $start->id))->toBeTrue()
            ->and($label($units[1]))->toBe(ProductionBatch::labelOf($start->number).'-02');
    });

    // Types a unit or batch number on the Scan page and presses Find (with the switch On the move happens at once, with no confirm).
    $type = function (string $typed) use ($browser): void {
        $browser->getByLabel('Scan or type a batch or unit number', true)->fill($typed);
        $browser->getByRole('button', ['name' => 'Find', 'exact' => true])->click();
    };
    $switch = fn () => $browser->getByRole('switch', ['name' => 'Move units as soon as I scan', 'exact' => true]);
    $split = fn (): ProductionBatch => ProductionBatch::query()->whereNotNull('split_from_id')->sole();

    GoldenPathStep::run('scan: first visit, the switch is On (INV-34 AC-1)', function () use ($page, $browser, $switch, $see) {
        $page->navigate(route('scan.index', absolute: false));
        $see('Ready. Scan the next ticket or unit label.');
        $page->assertSee('Move units as soon as I scan')
            ->assertSee('On: a ticket or a unit label moves at once, with no confirm. Remembered on this device.')
            ->assertSee('A scanner works like typing. Each ticket or unit label moves at once.')
            ->assertSee('Ready. Scan the next ticket or unit label.');
        expect($browser->getByText('On', true)->isVisible())->toBeTrue()
            ->and($switch()->isChecked())->toBeTrue();
    }, $page);

    GoldenPathStep::run('scan: B-0001-02 moves 1 unit to Sewing at once', function () use ($page, $type, $see, $units, $label, $sewing, $split) {
        $type($label($units[1]));
        $see($label($units[1]).' moved to Sewing');
        $page->assertDontSee('Move to Sewing?');

        $new = $split();
        $page->assertSee('1 unit · Denim Jacket · Indigo · M · new batch '.ProductionBatch::labelOf($new->number).', split from '.ProductionBatch::labelOf(ProductionBatch::query()->orderBy('id')->value('number')))
            ->assertSee('Wrong unit? Move it back on Progress › Sewing.');
        expect([$new->units, $new->phase_id, $new->split_from_id])->toBe([1, $sewing->id, ProductionBatch::query()->orderBy('id')->value('id')])
            ->and(ProductionUnit::query()->whereKey($units[1]->id)->value('production_batch_id'))->toBe($new->id);
    }, $page);

    GoldenPathStep::run('scan: B-0001-03 joins the batch already in Sewing', function () use ($page, $type, $see, $units, $label, $sewing, $start, $split) {
        $joined = $split();
        $type($label($units[2]));
        $see($label($units[2]).' moved to Sewing');
        $page->assertDontSee('Move to Sewing?')
            ->assertSee('1 unit · Denim Jacket · Indigo · M · joined batch '.ProductionBatch::labelOf($joined->number).' (now 2 units)');

        // Two units on one batch in Sewing, one left In cutting, and no third batch.
        expect(ProductionBatch::query()->count())->toBe(2)
            ->and([$joined->fresh()->units, $joined->fresh()->phase_id])->toBe([2, $sewing->id])
            ->and([$start->fresh()->units, $start->fresh()->phase_id])->toBe([1, null])
            ->and(ProductionUnit::query()->whereIn('number', [2, 3])->pluck('production_batch_id')->unique()->all())->toBe([$joined->id]);
    }, $page);

    GoldenPathStep::run('scan: the Sewing batch moves on to Finishing by its ticket number (INV-34 AC-3)', function () use ($page, $type, $see, $finishing, $split) {
        $joined = $split();
        $type(ProductionBatch::labelOf($joined->number));
        $see(ProductionBatch::labelOf($joined->number).' moved to Finishing');
        $page->assertDontSee('Move to Finishing?')
            ->assertSee('2 units · Denim Jacket · Indigo · M')
            ->assertSee('Wrong batch? Move it back on Progress › Finishing.');

        expect($joined->fresh()->phase_id)->toBe($finishing->id);
    }, $page);

    // The 2-minute rule asks first about what just moved: the moves so far are made five minutes old.
    ProductionBatchMove::query()->update(['created_at' => now()->subMinutes(5)]);

    GoldenPathStep::run('scan: a unit at the last phase is put in stock at once', function () use ($page, $browser, $type, $see, $units, $label, $jacket, $split) {
        $joined = $split();
        $type($label($units[1]));
        $see($label($units[1]).' put in stock');
        $page->assertDontSee('Put 1 unit in stock?')
            ->assertSee('1 unit · Denim Jacket · Indigo · M · Indigo M goes from 0 to 1');
        expect($browser->getByRole('link', ['name' => 'See the restock', 'exact' => true])->isVisible())->toBeTrue();

        $restock = ProductRestock::query()->sole();
        expect(shelfByColour($jacket))->toBe(['Indigo' => ['M' => 1]])
            ->and([$restock->units, $restock->note, $restock->reference])->toBe([1, 'From production', ProductionBatch::labelOf($joined->number)])
            ->and($joined->fresh()->units)->toBe(1);
        $page->assertNoJavaScriptErrors();
    }, $page);

    GoldenPathStep::run("scan: a unit label's link moves it on arrival, opened again it asks first (INV-34 AC-5, AC-4)", function () use ($page, $browser, $see, $units, $label, $sewing, $user) {
        $first = $units[0];
        $link = route('scan.unit', $first->code, absolute: false);

        $page->navigate($link);
        $see('Scanned '.$label($first).'.');
        $see($label($first).' moved to Sewing');
        $page->assertDontSee('Move to Sewing?')->assertSee('Wrong unit? Move it back on Progress › Sewing.');
        $heldBy = ProductionUnit::query()->whereKey($first->id)->value('production_batch_id');
        expect(ProductionBatch::query()->whereKey($heldBy)->value('phase_id'))->toBe($sewing->id);

        // The same link again, as a reload or the back button would: it asks first, and nothing moves.
        $page->navigate($link);
        $see('Move to Finishing?');
        $page->assertSee($label($first).' moved to Sewing')
            ->assertSee('('.$user->name.'). Scanning again moves it on to Finishing.')
            ->assertSee('"Move units as soon as I scan" is on, but this was just moved, so Invory asks first.')
            ->assertDontSee('Scanned '.$label($first).'.');
        expect(ProductionUnit::query()->whereKey($first->id)->value('production_batch_id'))->toBe($heldBy)
            ->and(ProductionBatch::query()->whereKey($heldBy)->value('phase_id'))->toBe($sewing->id);

        $browser->getByRole('button', ['name' => 'Not now', 'exact' => true])->click();
        expect(ProductionBatch::query()->whereKey($heldBy)->value('phase_id'))->toBe($sewing->id);

        // On a phone (375 x 667) the same confirm is a sheet: title, warning and both buttons in view, the keyboard on the title.
        $page->resize(375, 667);
        $page->navigate($link);
        $see('Move to Finishing?');
        $page->assertScript(justMovedConfirmFitsPhone(375, 667), 'ok');
        $browser->getByRole('button', ['name' => 'Not now', 'exact' => true])->click();
        $page->resize(1280, 900);
        expect(ProductionBatch::query()->whereKey($heldBy)->value('phase_id'))->toBe($sewing->id);
    }, $page);

    GoldenPathStep::run('scan: turning the switch Off is announced, kept after a reload and brings the confirm back (INV-34 AC-6)', function () use ($page, $browser, $switch, $type, $see, $units, $label) {
        $page->navigate(route('scan.index', absolute: false));
        $browser->getByText('Move units as soon as I scan', true)->click();
        $see('Scans now ask first.');
        $page->assertSee('Off: every scan asks you to confirm first. Remembered on this device.');
        expect($switch()->isChecked())->toBeFalse();

        $page->refresh();
        $see('Off: every scan asks you to confirm first. Remembered on this device.');
        $page->assertSee('Off: every scan asks you to confirm first. Remembered on this device.')
            ->assertSee('A scanner works like typing. Each ticket or unit label opens its move to confirm.');
        expect($switch()->isChecked())->toBeFalse();

        $type($label($units[2]));
        $see('Put 1 unit in stock?');
        $browser->getByRole('button', ['name' => 'Not now', 'exact' => true])->click();
        expect(ProductRestock::query()->count())->toBe(1);
    }, $page);

    foreach ([375 => 812, 320 => 640] as $width => $height) {
        GoldenPathStep::run("phone, {$width} px: Scan and Progress don't scroll sideways, Find and the switch row are 44 px", function () use ($page, $width, $height, $finishing) {
            $page->resize($width, $height);
            $page->navigate(route('scan.index', absolute: false));
            $page->assertSee('Move units as soon as I scan');
            $page->assertScript(unitCodesFitPhone($width, true), 'ok');

            $page->navigate(route('progress.index', ['phase' => $finishing->id], absolute: false));
            $page->assertSee('Start batch');
            $page->assertScript(unitCodesFitPhone($width, false), 'ok');
        }, $page);
    }
});
