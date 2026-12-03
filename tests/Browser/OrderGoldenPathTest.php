<?php

declare(strict_types=1);

use App\Actions\Products\SyncProductColours;
use App\Models\Colour;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductSizeStock;
use App\Models\User;
use App\Services\Workshops\CurrentWorkshop;
use Database\Seeders\DemoCatalogSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Browser\Support\GoldenPathStep;

/*
|--------------------------------------------------------------------------
| Golden path of INV-4, INV-13 and INV-14: record an order from the New order page to the Orders list
|--------------------------------------------------------------------------
|
| A signed-in user with the demo products opens "New order", types a new client's phone first (the Client card answers "New client"),
| finds the Denim Jacket and the Denim Jeans 5-pocket with "Search products", counts 50 and 30 units on their grids of quantity per
| colour and size, writes the note and saves. The order's page opens with the toast, the Order tracker at 0 of 80 units delivered
| and the two product cards; the new order is then the first row of the Orders list. Runs on the throwaway database of
| RefreshDatabase, like the other browser tests.
*/

/**
 * INV-32 fix round: the Orders filter bar at 1024/768 (search on its own first row, Delivery, Order status and Client on
 * the second, labels visible, 44 px controls) and at 1280 (one row). The layout needs a moment after a resize, so it re-reads
 * for up to two seconds. Returns "ok", or the problems found.
 */
function orderFiltersLayout(int $width, bool $oneRow): string
{
    return str_replace(
        ['__WIDTH__', '__ONE_ROW__'],
        [(string) $width, $oneRow ? 'true' : 'false'],
        <<<'JS'
        (async () => {
            const width = __WIDTH__;
            const oneRow = __ONE_ROW__;
            const measure = () => {
                const issues = [];
                if (window.innerWidth !== width) issues.push('the window is ' + window.innerWidth + ' px wide');

                const bar = document.querySelector('[role="search"][aria-label="Search orders"]');
                const search = bar?.querySelector('input[type="search"]');
                const controls = ['orders-status', 'orders-order-status', 'orders-client']
                    .map((id) => document.getElementById(id));
                const labels = ['orders-status', 'orders-order-status']
                    .map((id) => document.querySelector('label[for="' + id + '"]'));
                const boxes = controls.map((control) => control?.closest('div'));

                if (!bar || !search || controls.some((el) => !el) || labels.some((el) => !el) || boxes.some((el) => !el)) {
                    return ['a filter control, label or box is missing'];
                }

                const rect = (element) => element.getBoundingClientRect();
                const searchBox = rect(search);
                const filterRects = controls.map(rect);
                const heights = filterRects.map((box) => box.height);

                if (searchBox.width < 240) issues.push('the search is ' + searchBox.width + ' px wide, under 240');
                if (filterRects.some((box, i) => i > 0 && Math.abs(box.top - filterRects[0].top) > 1)) {
                    issues.push('the three filters are not on one row: ' + filterRects.map((box) => box.top).join(', '));
                }
                if (filterRects.some((box, i) => i > 0 && box.left < filterRects[i - 1].left - 1)) {
                    issues.push('the three filters are not left to right: ' + filterRects.map((box) => box.left).join(', '));
                }

                labels.forEach((label, i) => {
                    const expected = ['Delivery', 'Order status'][i];
                    const style = getComputedStyle(label);
                    if (label.textContent.trim() !== expected) issues.push('the label is "' + label.textContent.trim() + '", not "' + expected + '"');
                    if (style.display === 'none' || style.visibility === 'hidden') issues.push('the ' + expected + ' label is hidden');
                    if (rect(label).bottom > rect(controls[i]).top + 1) issues.push('the ' + expected + ' label is not above its select');
                });

                if (!oneRow && heights.some((height) => height < 43.5)) {
                    issues.push('a filter is under 44 px: ' + heights.map((height) => Math.round(height * 10) / 10).join(', '));
                }

                if (oneRow) {
                    if (searchBox.bottom <= filterRects[0].top + 1) issues.push('the search is on a row of its own at 1280');
                } else if (searchBox.bottom > filterRects[0].top + 1) {
                    issues.push('the search is not on its own first row');
                }

                const root = document.documentElement;
                if (root.scrollWidth > window.innerWidth) issues.push('the page scrolls sideways: ' + root.scrollWidth + ' > ' + window.innerWidth);
                if (document.body.scrollWidth > window.innerWidth) issues.push('the body scrolls sideways: ' + document.body.scrollWidth + ' > ' + window.innerWidth);
                if (bar.scrollWidth > bar.clientWidth + 1) issues.push('the filter bar scrolls sideways: ' + bar.scrollWidth + ' > ' + bar.clientWidth);

                return issues;
            };

            let issues = measure();
            for (let attempt = 0; attempt < 20 && issues.length > 0; attempt++) {
                await new Promise((resolve) => setTimeout(resolve, 100));
                issues = measure();
            }

            return issues.length === 0 ? 'ok' : issues.join(' | ');
        })()
        JS,
    );
}

/**
 * INV-38: the grid at 1024/1440 — the page stays put, the middle region overflows and its hint shows, the header, Date,
 * Full name and actions are sticky, the Date/Status sort names and aria-sort are there, and the pinned cells stay after
 * a horizontal scroll. The layout needs a moment after a resize, so it re-reads for up to two seconds.
 */
function ordersGridLayout(int $width): string
{
    return str_replace('__WIDTH__', (string) $width, <<<'JS'
    (async () => {
        const width = __WIDTH__;
        const measure = () => {
            const issues = [];
            if (window.innerWidth !== width) issues.push('the window is ' + window.innerWidth + ' px wide');

            const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
            if (!region) {
                return ['no grid region'];
            }

            const root = document.documentElement;
            if (root.scrollWidth > window.innerWidth) issues.push('the page scrolls sideways: ' + root.scrollWidth + ' > ' + window.innerWidth);
            if (document.body.scrollWidth > window.innerWidth) issues.push('the body scrolls sideways: ' + document.body.scrollWidth + ' > ' + window.innerWidth);
            if (region.scrollWidth <= region.clientWidth + 1) issues.push('the grid does not overflow: ' + region.scrollWidth + ' <= ' + region.clientWidth);

            const hint = Array.from(document.querySelectorAll('p')).some((p) => p.textContent.trim() === 'Scroll sideways for more columns.');
            if (!hint) issues.push('no scroll-sideways hint');

            const table = region.querySelector('table');
            const headers = table ? Array.from(table.querySelectorAll('thead th')) : [];
            const dateHeader = headers[0];
            const fullHeader = headers[1];
            const statusHeader = headers[3];
            const actionsHeader = headers[headers.length - 1];

            if (!table || !dateHeader || !fullHeader || !statusHeader || !actionsHeader) {
                return ['grid headers missing'];
            }

            const style = (element) => getComputedStyle(element);
            const columnWidth = (element) => Math.round(element.getBoundingClientRect().width * 10) / 10;

            if (style(dateHeader).position !== 'sticky' || style(dateHeader).top !== '0px') issues.push('the Date header is not sticky');
            if (style(dateHeader).left !== '0px') issues.push('the Date header is not pinned left: ' + style(dateHeader).left);
            if (style(fullHeader).position !== 'sticky' || style(fullHeader).left !== '112px') issues.push('Full name is not pinned at 112px: ' + style(fullHeader).left);
            if (style(actionsHeader).position !== 'sticky' || style(actionsHeader).right !== '0px') issues.push('Actions is not pinned right: ' + style(actionsHeader).right);

            // INV-38 fix: the design widths stay exact, and Total is the only auto column.
            if (Math.abs(columnWidth(dateHeader) - 112) > 1) issues.push('Date is ' + columnWidth(dateHeader) + ' px, not 112');
            if (Math.abs(columnWidth(fullHeader) - 168) > 1) issues.push('Full name is ' + columnWidth(fullHeader) + ' px, not 168');
            if (Math.abs(columnWidth(actionsHeader) - 96) > 1) issues.push('Actions is ' + columnWidth(actionsHeader) + ' px, not 96');

            const totalColumn = table.querySelectorAll('col')[7];
            if (!totalColumn || totalColumn.style.width !== '') issues.push('the Total column is pinned, not auto: ' + totalColumn?.style.width);

            const dateButton = dateHeader.querySelector('button');
            const statusButton = statusHeader.querySelector('button');
            if (dateButton?.getAttribute('aria-label') !== 'Sort by date') issues.push('the Date sort name is wrong');
            if (statusButton?.getAttribute('aria-label') !== 'Sort by status') issues.push('the Status sort name is wrong');
            if (dateHeader.getAttribute('aria-sort') !== 'descending') issues.push('Date aria-sort is not descending');
            if (statusHeader.getAttribute('aria-sort') !== 'none') issues.push('Status aria-sort is not none');
            if (region.tabIndex !== 0) issues.push('the grid region is not focusable');

            const row = table.querySelector('tbody tr');

            if (!row) {
                issues.push('no grid row');
            } else {
                const cells = Array.from(row.querySelectorAll('td'));
                const regionRect = region.getBoundingClientRect();
                region.scrollLeft = 300;
                const dateLeft = cells[0]?.getBoundingClientRect().left;
                const fullLeft = cells[1]?.getBoundingClientRect().left;
                const actionsRight = cells[cells.length - 1]?.getBoundingClientRect().right;

                if (region.scrollLeft === 0) issues.push('the grid did not scroll sideways');
                if (dateLeft === undefined || Math.abs(dateLeft - regionRect.left) > 1) issues.push('Date is not pinned after scrolling: ' + dateLeft + ' vs ' + regionRect.left);
                if (fullLeft === undefined || Math.abs(fullLeft - (regionRect.left + 112)) > 1) issues.push('Full name is not pinned after scrolling: ' + fullLeft + ' vs ' + (regionRect.left + 112));
                if (actionsRight === undefined || Math.abs(actionsRight - regionRect.right) > 1) issues.push('Actions is not pinned after scrolling: ' + actionsRight + ' vs ' + regionRect.right);
                region.scrollLeft = 0;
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
 * INV-38 fix: at 1024, a Sort click scrolls the grid 300 px sideways and must keep the same grid node, the same button
 * focused and the same scrollLeft while the list visit loads. Runs for Date, then Status. Before the fix the loading
 * branch unmounted the grid (focus and scroll lost).
 */
function orderLoadingKeepsGrid(): string
{
    return <<<'JS'
    (async () => {
        const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
        const date = document.querySelector('th button[aria-label="Sort by date"]');
        const status = document.querySelector('th button[aria-label="Sort by status"]');

        if (!region || !date || !status) {
            return 'no grid region, Date sort or Status sort';
        }

        if (window.innerWidth !== 1024) {
            return 'the window is ' + window.innerWidth + ' px wide, not 1024';
        }

        let removed = false;
        const observer = new MutationObserver(() => {
            if (!document.contains(region)) {
                removed = true;
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });

        const results = [];

        for (const [name, button, header] of [
            ['Date', date, date.closest('th')],
            ['Status', status, status.closest('th')],
        ]) {
            region.scrollLeft = 300;
            button.focus();
            button.click();

            let sorted = false;

            for (let attempt = 0; attempt < 40; attempt++) {
                await sleep(100);

                if (!document.contains(region)) {
                    removed = true;
                    break;
                }

                if (header.getAttribute('aria-sort') === 'ascending') {
                    sorted = true;
                    break;
                }
            }

            if (!sorted) results.push(name + ' did not sort');
            if (removed) results.push(name + ': the grid was removed while loading');
            if (document.activeElement !== button) results.push(name + ': the sort button lost focus');
            if (!document.contains(region)) results.push(name + ': the grid region is gone');
            if (region.scrollLeft !== 300) results.push(name + ': scrollLeft is ' + region.scrollLeft + ', not 300');
        }

        observer.disconnect();

        return results.length === 0 ? 'ok' : results.join(' | ');
    })()
    JS;
}

/**
 * INV-38 fix: the huge Total at 1024/1440 — the Total column grows instead of wrapping, the Note never overlaps it, the
 * middle region scrolls and the page does not, and Date/Full name/Actions keep the design widths.
 */
function orderHugeTotalLayout(int $width): string
{
    return str_replace('__WIDTH__', (string) $width, <<<'JS'
    (async () => {
        const width = __WIDTH__;
        const measure = () => {
            const issues = [];
            if (window.innerWidth !== width) issues.push('the window is ' + window.innerWidth + ' px wide');

            const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
            const table = region?.querySelector('table');
            const row = table?.querySelector('tbody tr');
            const cells = row ? Array.from(row.querySelectorAll('td')) : [];
            const headers = table ? Array.from(table.querySelectorAll('thead th')) : [];

            if (!region || !table || cells.length < 9 || headers.length < 12) {
                return ['the grid row or headers are missing'];
            }

            const totalCell = cells[7];
            const noteCell = cells[8];
            const totalLine = totalCell.querySelector('p');
            const total = totalCell.innerText.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
            const totalRect = totalCell.getBoundingClientRect();
            const noteRect = noteCell.getBoundingClientRect();
            const columnWidth = (element) => Math.round(element.getBoundingClientRect().width * 10) / 10;
            const root = document.documentElement;

            if (total !== 'TND 1,234,567,890.345') issues.push('the total reads "' + total + '"');
            if (!totalLine || getComputedStyle(totalLine).whiteSpace !== 'nowrap') issues.push('the total wraps');
            if (totalLine && totalLine.getClientRects().length !== 1) issues.push('the total is not one line');
            if (totalRect.width <= 160) issues.push('the Total column did not grow: ' + totalRect.width + ' px');
            if (noteRect.left < totalRect.right - 1) issues.push('the Note overlaps the Total: ' + noteRect.left + ' < ' + totalRect.right);
            if (region.scrollWidth <= region.clientWidth + 1) issues.push('the grid does not scroll sideways');
            if (root.scrollWidth > window.innerWidth) issues.push('the page scrolls sideways: ' + root.scrollWidth + ' > ' + window.innerWidth);
            if (document.body.scrollWidth > window.innerWidth) issues.push('the body scrolls sideways: ' + document.body.scrollWidth + ' > ' + window.innerWidth);

            if (Math.abs(columnWidth(headers[0]) - 112) > 1) issues.push('Date is ' + columnWidth(headers[0]) + ' px, not 112');
            if (Math.abs(columnWidth(headers[1]) - 168) > 1) issues.push('Full name is ' + columnWidth(headers[1]) + ' px, not 168');
            if (Math.abs(columnWidth(headers[11]) - 96) > 1) issues.push('Actions is ' + columnWidth(headers[11]) + ' px, not 96');

            const totalColumn = table.querySelectorAll('col')[7];
            if (!totalColumn || totalColumn.style.width !== '') issues.push('the Total column is pinned, not auto: ' + totalColumn?.style.width);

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
 * INV-38 fix: with a coarse pointer at 1024/1280, the two row actions, the status pill and Search, Delivery, Order status,
 * Client and (at 1024) Sort are all at least 44 px tall.
 */
function orderTouchTargets(int $width): string
{
    return str_replace('__WIDTH__', (string) $width, <<<'JS'
    (async () => {
        const width = __WIDTH__;
        const measure = () => {
            const issues = [];
            if (window.innerWidth !== width) issues.push('the window is ' + window.innerWidth + ' px wide');
            if (!matchMedia('(pointer: coarse)').matches) issues.push('the pointer is not coarse');

            const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
            const row = region?.querySelector('tbody tr');
            const targets = [
                ['Edit', row?.querySelector('a[aria-label^="Edit order"]')],
                ['Delete', row?.querySelector('button[aria-label^="Delete order"]')],
                ['Status pill', row?.querySelector('[role="combobox"]')],
                ['Search', document.getElementById('orders-search')],
                ['Delivery', document.getElementById('orders-status')],
                ['Order status', document.getElementById('orders-order-status')],
                ['Client', document.getElementById('orders-client')],
            ];
            const sort = document.getElementById('orders-sort');

            if (sort && sort.getBoundingClientRect().width > 0) {
                targets.push(['Sort', sort]);
            }

            for (const [name, element] of targets) {
                if (!element) {
                    issues.push(name + ' is missing');
                    continue;
                }

                const rect = element.getBoundingClientRect();

                if (rect.width === 0) {
                    issues.push(name + ' is not visible');
                    continue;
                }

                if (rect.height < 43.5) {
                    issues.push(name + ' is ' + (Math.round(rect.height * 10) / 10) + ' px, under 44');
                }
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

/** INV-38 fix: a fine pointer at 1280 keeps the 36 px actions/filters and the 28 px status pill. */
function orderMouseTargets(): string
{
    return <<<'JS'
    (async () => {
        const measure = () => {
            const issues = [];
            if (window.innerWidth !== 1280) issues.push('the window is ' + window.innerWidth + ' px wide');
            if (!matchMedia('(pointer: fine)').matches) issues.push('the pointer is not fine');

            const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
            const row = region?.querySelector('tbody tr');
            const targets = [
                ['Edit', row?.querySelector('a[aria-label^="Edit order"]'), 36],
                ['Delete', row?.querySelector('button[aria-label^="Delete order"]'), 36],
                ['Status pill', row?.querySelector('[role="combobox"]'), 28],
                ['Search', document.getElementById('orders-search'), 36],
                ['Delivery', document.getElementById('orders-status'), 36],
                ['Order status', document.getElementById('orders-order-status'), 36],
                ['Client', document.getElementById('orders-client'), 36],
            ];

            for (const [name, element, expected] of targets) {
                if (!element) {
                    issues.push(name + ' is missing');
                    continue;
                }

                const height = element.getBoundingClientRect().height;

                if (Math.abs(height - expected) > 1) {
                    issues.push(name + ' is ' + (Math.round(height * 10) / 10) + ' px, not ' + expected);
                }
            }

            const sort = document.getElementById('orders-sort');
            if (sort && sort.getBoundingClientRect().width > 0) issues.push('Sort is visible at 1280');

            return issues;
        };

        let issues = measure();
        for (let attempt = 0; attempt < 20 && issues.length > 0; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            issues = measure();
        }

        return issues.length === 0 ? 'ok' : issues.join(' | ');
    })()
    JS;
}

it('records an order through Search products and the colour grid, then finds it first on the Orders list', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    $this->seed(DemoCatalogSeeder::class);
    $user = User::factory()->create();

    // INV-39: the card's example, set on the demo products only; the seeder stays untouched. The finished-stock rows of
    // the old colour go before its product-colour link, so the product has one colour (Indigo) and no orphan stock.
    CurrentWorkshop::run($user->workshop_id, function (): void {
        $indigo = Colour::query()->where('name', 'Indigo')->firstOrFail();

        foreach (['PRD-JKT-001' => '89.0000', 'PRD-JNS-005' => '69.0000'] as $sku => $price) {
            $product = Product::query()->where('sku', $sku)->firstOrFail();
            $product->update(['selling_price' => $price]);
            ProductSizeStock::query()->where('product_id', $product->id)->delete();
            app(SyncProductColours::class)->handle($product, [$indigo->id]);
        }
    });

    $page = visit('/login');
    $browser = $page->page();

    GoldenPathStep::run('sign in', function () use ($page, $browser, $user) {
        $browser->getByLabel('Email address', true)->fill($user->email);
        $browser->getByLabel('Password', true)->fill('password');
        $browser->getByRole('button', ['name' => 'Log in', 'exact' => true])->click();
        $page->assertPathIs('/dashboard');
    }, $page);

    GoldenPathStep::run('new order: the three cards, the client found by phone', function () use ($page, $browser) {
        $page->navigate(route('orders.create', absolute: false));
        $page->assertSee('New order');

        // INV-4: Client, Products and Details, in that order; the Client card opens with Phone, before Name and City.
        $page->assertScript(<<<'JS'
        (() => {
            const form = document.querySelector('form');
            const cards = Array.from(form.querySelectorAll('h2')).map((heading) => heading.innerText.trim());
            const client = Array.from(form.querySelectorAll('section'))
                .find((section) => section.querySelector('h2')?.innerText.trim() === 'Client');
            const first = client?.querySelector('input');
            return [cards.join(' | '), first?.type, first?.labels?.[0]?.innerText.trim()].join(' ; ');
        })()
        JS, 'Client | Products | Details ; tel ; Phone');

        // INV-12: the phone finds the client; a number that isn't one of yours says so, and Name and City stay.
        $browser->getByLabel('Phone', true)->fill('71 234 567');
        $browser->getByLabel('Name', true)->focus();
        $page->assertSee("New client. 71 234 567 isn't one of your clients yet.");
        $browser->getByLabel('Name', true)->fill('Boutique Lina');
        $browser->getByLabel('City', true)->fill('Tunis');
        // INV-39: the client's source is the card example's Instagram.
        $browser->getByRole('region', ['name' => 'Client', 'exact' => true])
            ->getByRole('button', ['name' => 'Instagram', 'exact' => true])
            ->click();

        $page->assertSee('No products on this order yet');
    }, $page);

    GoldenPathStep::run('new order: add the Denim Jacket and count 50 units', function () use ($page, $browser) {
        // INV-13, AC-1: Search products finds it, "Add to order" puts it on the order.
        $browser->getByRole('searchbox', ['name' => 'Search products', 'exact' => true])->fill('Denim Jacket');
        $page->assertSee('1 product found');
        $browser->getByRole('button', ['name' => 'Add Denim Jacket to this order', 'exact' => true])->click();

        $page->assertSee('On this order · 1 product');

        // INV-13, AC-2: a field per colour and size, the demo shelf empty, Indigo S 10 · M 20 · L 15 · XL 5.
        $grid = $browser->getByRole('table', ['name' => 'Quantity per colour and size · Denim Jacket', 'exact' => true]);
        expect($grid->getByRole('columnheader')->allTextContents())->toBe(['Colour', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Total']);
        expect($grid->getByRole('rowheader', ['name' => 'Indigo', 'exact' => true])->isVisible())->toBeTrue();
        expect($grid->getByText('Out of stock', true)->count())->toBe(7);

        foreach (['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5'] as $size => $units) {
            $grid->getByLabel("Indigo {$size}", true)->fill($units);
        }

        $page->assertSee('Total 50 units');
    }, $page);

    GoldenPathStep::run('new order: add the Denim Jeans 5-pocket and count 30 units', function () use ($page, $browser) {
        $browser->getByRole('searchbox', ['name' => 'Search products', 'exact' => true])->fill('Denim Jeans 5-pocket');
        $page->assertSee('1 product found');
        $browser->getByRole('button', ['name' => 'Add Denim Jeans 5-pocket to this order', 'exact' => true])->click();

        $grid = $browser->getByRole('table', ['name' => 'Quantity per colour and size · Denim Jeans 5-pocket', 'exact' => true]);

        foreach (['S' => '5', 'M' => '10', 'L' => '10', 'XL' => '5'] as $size => $units) {
            $grid->getByLabel("Indigo {$size}", true)->fill($units);
        }

        $page->assertSee('Total 30 units')
            ->assertSee('On this order · 2 products')
            ->assertSee('Total on this order · 80 units · 2 products');
    }, $page);

    GoldenPathStep::run('new order: the delivery fields, the note, then Save order', function () use ($page, $browser) {
        // INV-39: City and Address 1 live in Details; the client's own City is the Client card's exact "City" field.
        $details = $browser->getByRole('region', ['name' => 'Details', 'exact' => true]);
        $details->getByLabel('City (optional)', true)->fill('Tunis');
        $details->getByLabel('Address 1 (optional)', true)->fill('12 Rue de Marseille');
        // INV-38: the grid's Date column reads this deterministic date, not the day the test runs.
        $browser->getByLabel('Order date', true)->fill('2026-10-15');
        $browser->getByLabel('Note (optional)', true)->fill('Deliver before 30 Oct, in 2 boxes');
        $browser->getByRole('button', ['name' => 'Save order', 'exact' => true])->click();

        $page->assertSee('Order recorded. Boutique Lina is now one of your clients.');
        $page->assertPathIs(route('orders.show', Order::query()->firstOrFail(), false));
    }, $page);

    GoldenPathStep::run('order page: the tracker and the two product cards at nothing delivered', function () use ($page) {
        // INV-14, AC-1: the deferred tracker lands at 0 of 80; its four tiles and the two cards hold the server's figures.
        // INV-39: the description ends with the saved total, and the order's own delivery line follows the client line.
        $page->assertSee('Ordered ')
            ->assertSee('2 products · 80 units')
            ->assertSee("TND\u{00A0}6,520.000")
            ->assertSee('Deliver to Tunis · 12 Rue de Marseille')
            ->assertSee('0 of 80 units delivered');

        // The tiles are read as one innerText each: their label and figure are two elements with no whitespace between them in the DOM.
        $page->assertScript(<<<'JS'
        Array.from(document.querySelectorAll('ul[aria-label="Units of this order"] > li'))
            .map((tile) => tile.innerText.replace(/\s+/g, ' ').trim())
            .join(' | ')
        JS, 'To deliver 80 units | Delivered 0 units | Cancelled 0 units | Total 80 units ordered');

        $page->assertSee('0 of 50 delivered')
            ->assertSee('0 of 30 delivered')
            ->assertSee("TND\u{00A0}89.000")
            ->assertSee("TND\u{00A0}69.000");

        // INV-39, AC-5: the client line keeps the source and the phone but not the client's own city; the order's own
        // Tunis is in the separate Deliver to line, so this check is scoped to the client line.
        $page->assertScript(<<<'JS'
        (() => {
            const link = Array.from(document.querySelectorAll('a'))
                .find((a) => a.textContent.trim() === 'All orders of Boutique Lina');
            const line = link?.parentElement;
            if (!line) {
                return 'no client line';
            }

            const text = line.innerText.replace(/\s+/g, ' ').trim();

            return !text.includes('Tunis') && text.includes('Instagram') && text.includes('71 234 567') ? 'ok' : text;
        })()
        JS, 'ok');
    }, $page);

    GoldenPathStep::run('orders list: the new order is the first row of the grid', function () use ($page, $browser) {
        $page->resize(1280, 900);
        $page->navigate(route('orders.index', absolute: false));

        // INV-38, AC-1: the eleven columns of the grid's first row, in the human's order. The date is the one filled in the
        // form; the status is the pill only; the quantity is the whole order and its parts, zero parts left out.
        $page->assertScript(<<<'JS'
        (() => {
            const normalize = (text) => text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
            const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
            const row = region?.querySelector('table tbody tr');
            if (!row) {
                return '';
            }

            return Array.from(row.querySelectorAll('td'))
                .slice(0, 11)
                .map((cell) => normalize(cell.innerText))
                .join(' | ');
        })()
        JS, '15 Oct 2026 | Boutique Lina | 71 234 567 | Confirmé | Tunis | 12 Rue de Marseille | 50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5) 30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5) | TND 6,520.000 | Deliver before 30 Oct, in 2 boxes | Instagram | 80 units 80 to deliver');

        $region = $browser->getByRole('region', ['name' => 'Orders, all columns', 'exact' => true]);

        expect(
            $region->getByRole('link', ['name' => 'Edit order of Boutique Lina on 15 Oct 2026', 'exact' => true])->isVisible(),
        )->toBeTrue();
        expect(
            $region->getByRole('button', ['name' => 'Delete order of Boutique Lina on 15 Oct 2026', 'exact' => true])->isVisible(),
        )->toBeTrue();
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 1024 px, two rows, with Sort', function () use ($page, $browser) {
        $page->resize(1024, 900);
        $page->assertScript(orderFiltersLayout(1024, false), 'ok');
        expect($browser->getByRole('combobox', ['name' => 'Sort', 'exact' => true])->isVisible())->toBeTrue();
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 768 px, two rows, with Sort', function () use ($page, $browser) {
        $page->resize(768, 900);
        $page->assertScript(orderFiltersLayout(768, false), 'ok');
        expect($browser->getByRole('combobox', ['name' => 'Sort', 'exact' => true])->isVisible())->toBeTrue();
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 1280 px, one row, without Sort', function () use ($page, $browser) {
        $page->resize(1280, 900);
        $page->assertScript(orderFiltersLayout(1280, true), 'ok');
        expect($browser->getByRole('combobox', ['name' => 'Sort', 'exact' => true])->isVisible())->toBeFalse();
    }, $page);

    GoldenPathStep::run('orders list: the grid at 1024 px, pinned and scrolling', function () use ($page) {
        $page->resize(1024, 900);
        $page->assertScript(ordersGridLayout(1024), 'ok');
    }, $page);

    GoldenPathStep::run('orders list: the grid at 1440 px, pinned and scrolling', function () use ($page) {
        $page->resize(1440, 900);
        $page->assertScript(ordersGridLayout(1440), 'ok');
        $page->resize(1280, 900);
    }, $page);

    GoldenPathStep::run('orders list: Sort keeps the grid, focus and its sideways scroll while loading', function () use ($page) {
        $page->resize(1024, 900);
        $page->assertScript(orderLoadingKeepsGrid(), 'ok');
        $page->resize(1280, 900);
    }, $page);

    GoldenPathStep::run('orders list: a huge Total grows its column without overlapping the Note', function () use ($page) {
        // SQLite stores the decimal as a float, so 123,456,789,012.345 would come back as .350; 1,234,567,890.345
        // keeps the exact .345 and is still far past the 160 px column (the unit test covers the 12-digit string).
        $order = Order::query()->firstOrFail();
        $originalTotal = (string) $order->total_price;
        $order->forceFill(['total_price' => '1234567890.3450'])->save();

        try {
            $page->navigate(route('orders.index', absolute: false));
            $page->resize(1024, 900);
            $page->assertScript(orderHugeTotalLayout(1024), 'ok');
            $page->resize(1440, 900);
            $page->assertScript(orderHugeTotalLayout(1440), 'ok');
        } finally {
            $order->forceFill(['total_price' => $originalTotal])->save();
        }

        $page->navigate(route('orders.index', absolute: false));
        $page->resize(1280, 900);
    }, $page);

    GoldenPathStep::run('orders list: the compact card at 375 px, its Filters Sort and a card status change', function () use ($page, $browser) {
        $page->resize(375, 812);

        // AC-5: only the card fields; no phone, city, address, source, note, delivery word or progress counts. The card,
        // its name link and its status pill need a moment after the resize.
        $page->assertScript(<<<'JS'
        (async () => {
            for (let attempt = 0; attempt < 20; attempt++) {
                const list = document.querySelector('ul[aria-label="Orders"]');
                const card = list?.querySelector('li');
                if (window.innerWidth === 375 && card && card.getBoundingClientRect().width > 0) {
                    const text = card.innerText.replace(/\s+/g, ' ').trim();
                    const forbidden = ['71 234 567', 'Tunis', '12 Rue de Marseille', 'Instagram', 'Deliver before 30 Oct', 'to deliver', 'delivered', 'cancelled', 'Delivery:'];
                    const found = forbidden.filter((part) => text.includes(part));
                    const wanted = ['Boutique Lina', '15 Oct 2026', 'TND', '6,520.000', '50 × Denim Jacket', '+ 1 more product'];
                    const missing = wanted.filter((part) => !text.includes(part));
                    const link = Array.from(card.querySelectorAll('a')).find((anchor) => anchor.textContent.trim() === 'Boutique Lina');
                    const pill = card.querySelector(`button[aria-label="Order status of Boutique Lina's order of 15 Oct 2026"]`);

                    if (!link || !pill) {
                        return 'the card name link or status pill is missing';
                    }

                    if (found.length === 0 && missing.length === 0) {
                        return 'ok';
                    }

                    return `forbidden=${found.join(',')} missing=${missing.join(',')}`;
                }

                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            return 'the compact card is not visible';
        })()
        JS, 'ok');

        $page->assertScript(<<<'JS'
        (() => {
            const card = document.querySelector('ul[aria-label="Orders"] > li');
            if (!card) return 'no card';
            const actions = Array.from(card.querySelectorAll('a,button')).filter((element) => /^(Edit|Delete) order of/.test(element.getAttribute('aria-label') ?? ''));
            return actions.length === 2 && actions.every((element) => element.getBoundingClientRect().height >= 44) ? 'ok' : actions.map((element) => element.getAttribute('aria-label') + ':' + element.getBoundingClientRect().height).join(' | ');
        })()
        JS, 'ok');

        // The Filters sheet holds Sort; choosing Oldest first stays out of the Filters badge.
        $browser->getByRole('button', ['name' => 'Filters', 'exact' => true])->click();

        // The sheet animates in; wait for its Sort control.
        $page->assertScript(<<<'JS'
        (async () => {
            for (let attempt = 0; attempt < 20; attempt++) {
                const sort = document.querySelector('[role="dialog"] #orders-sort');
                if (sort && sort.getBoundingClientRect().width > 0) {
                    return 'ok';
                }

                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            return 'the Filters sheet Sort is not visible';
        })()
        JS, 'ok');

        $filters = $browser->getByRole('dialog', ['name' => 'Filters', 'exact' => true]);
        $filters->getByRole('combobox', ['name' => 'Sort', 'exact' => true])->click();
        $browser->getByRole('option', ['name' => 'Oldest first', 'exact' => true])->click();
        $browser->getByRole('button', ['name' => 'Close', 'exact' => true])->click();

        // The sheet closes; the Filters button remains, with no Sort in its count.
        $page->assertScript(<<<'JS'
        (async () => {
            for (let attempt = 0; attempt < 20; attempt++) {
                const button = Array.from(document.querySelectorAll('button'))
                    .find((candidate) => candidate.textContent.trim() === 'Filters');
                if (document.querySelectorAll('[role="dialog"]').length === 0 && button && button.getBoundingClientRect().width > 0) {
                    return 'ok';
                }

                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            return 'the Filters button is not visible';
        })()
        JS, 'ok');

        // The card's own INV-32 sheet changes the status; the 1280 grid later changes it to Réalisation.
        $browser->getByRole('list', ['name' => 'Orders', 'exact' => true])
            ->getByRole('listitem')->first()
            ->getByRole('button', ['name' => "Order status of Boutique Lina's order of 15 Oct 2026", 'exact' => true])->click();
        $orderStatus = $browser->getByRole('dialog', ['name' => 'Order status', 'exact' => true]);
        $orderStatus->getByRole('option', ['name' => 'Pickup', 'exact' => true])->click();
        $page->assertSee('Status changed to Pickup.');
        $page->assertScript(<<<'JS'
        (async () => {
            const read = () => {
                const card = document.querySelector('ul[aria-label="Orders"] > li');
                return card ? card.innerText.replace(/\s+/g, ' ').trim() : '';
            };

            for (let attempt = 0; attempt < 20; attempt++) {
                if (read().includes('Pickup')) {
                    return 'Pickup';
                }

                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            return read();
        })()
        JS, 'Pickup');

        $page->resize(320, 800);
        $page->assertScript(<<<'JS'
        (() => {
            const root = document.documentElement;
            const body = document.body;
            return root.scrollWidth <= window.innerWidth && body.scrollWidth <= window.innerWidth
                ? 'ok'
                : `${root.scrollWidth}/${body.scrollWidth} > ${window.innerWidth}`;
        })()
        JS, 'ok');
        $page->resize(1280, 900);
    }, $page);

    GoldenPathStep::run('orders list: choose Réalisation from the first row status', function () use ($page, $browser) {
        // INV-32, AC-2: the status pill is the grid row's only combobox. Its accessible name carries the date, so it is
        // reached by role inside the row, never by name; choosing it saves at once through PATCH orders/{order}/status.
        $region = $browser->getByRole('region', ['name' => 'Orders, all columns', 'exact' => true]);
        $region->locator('tbody tr')->first()->getByRole('combobox')->click();
        $browser->getByRole('option', ['name' => 'Réalisation', 'exact' => true])->click();

        $page->assertSee('Status changed to Réalisation.');

        // The row stays (no reload) and its Status cell — the fourth td, after Date, Full name and Phone — reads the new word.
        $page->assertScript(<<<'JS'
        (async () => {
            const read = () => {
                const region = document.querySelector('[role="region"][aria-label="Orders, all columns"]');
                const row = region?.querySelector('tbody tr');
                const cell = row?.querySelectorAll('td')[3];
                return cell ? cell.innerText.replace(/\s+/g, ' ').trim() : '';
            };

            for (let attempt = 0; attempt < 20; attempt++) {
                if (read() === 'Réalisation') {
                    return 'Réalisation';
                }

                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            return read();
        })()
        JS, 'Réalisation');
    }, $page);

    GoldenPathStep::run('orders list: mouse keeps 36/28 px at 1280 while a coarse pointer gets 44 px', function () use ($page) {
        $page->resize(1280, 900);
        $page->assertScript(orderMouseTargets(), 'ok');
    }, $page);

    GoldenPathStep::run('orders list: coarse-pointer targets at 1024 and 1280 px, in a touch context', function () use ($user) {
        // A second context with hasTouch: (pointer: coarse) must switch the 36/28 mouse sizes to 44 px at every width.
        $touch = visit('/login', ['hasTouch' => true]);

        // The context may already carry the signed-in session; otherwise sign in on its own form.
        if (parse_url($touch->url(), PHP_URL_PATH) !== '/dashboard') {
            $touch->page()->getByLabel('Email address', true)->fill($user->email);
            $touch->page()->getByLabel('Password', true)->fill('password');
            $touch->page()->getByRole('button', ['name' => 'Log in', 'exact' => true])->click();
            $touch->assertPathIs('/dashboard');
        }

        $touch->navigate(route('orders.index', absolute: false));

        $touch->resize(1024, 900);
        $touch->assertScript(orderTouchTargets(1024), 'ok');
        $touch->resize(1280, 900);
        $touch->assertScript(orderTouchTargets(1280), 'ok');
        $touch->assertNoJavaScriptErrors();
    });

    GoldenPathStep::run('order page: the order status reads Réalisation while the tracker keeps Not started', function () use ($page) {
        $page->navigate(route('orders.show', Order::query()->firstOrFail(), false));

        // The deferred tracker lands first; the toast may outlive the visit, so the header line is scoped by its own label.
        $page->assertSee('0 of 80 units delivered');

        // INV-32, AC-4: a grey "Order status" label and the read-only pill, both inside the header line.
        $page->assertScript(<<<'JS'
        (() => {
            const label = Array.from(document.querySelectorAll('span'))
                .find((el) => el.children.length === 0 && el.textContent.trim() === 'Order status');

            return label && label.classList.contains('text-muted-foreground') ? 'grey Order status' : 'no grey Order status label';
        })()
        JS, 'grey Order status');

        $page->assertScript(<<<'JS'
        (() => {
            const label = Array.from(document.querySelectorAll('span'))
                .find((el) => el.children.length === 0 && el.textContent.trim() === 'Order status');
            const line = label?.parentElement;
            if (!line) {
                return 'no Order status line';
            }

            const pill = Array.from(line.children).find((el) => el !== label && el.textContent.trim() === 'Réalisation');
            const picker = line.querySelector('[role="combobox"], [role="button"], [aria-haspopup]');
            const chevron = line.querySelector('svg');

            return pill && !picker && !chevron ? 'read-only Réalisation' : `pill=${Boolean(pill)} picker=${Boolean(picker)} chevron=${Boolean(chevron)}`;
        })()
        JS, 'read-only Réalisation');

        // The Order tracker still shows the automatic Delivery status, not the hand-set word.
        $page->assertScript(<<<'JS'
        (() => {
            const tracker = Array.from(document.querySelectorAll('section'))
                .find((section) => section.querySelector('h2')?.innerText.trim() === 'Order tracker');
            const status = tracker?.querySelector('[data-status]');

            return status ? `${status.getAttribute('data-status')} | ${status.innerText.trim()}` : '';
        })()
        JS, 'not_started | Not started');

        $page->assertNoJavaScriptErrors();
    }, $page);
});
