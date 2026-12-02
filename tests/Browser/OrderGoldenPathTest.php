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

    GoldenPathStep::run('orders list: the new order is the first row', function () use ($page) {
        $page->navigate(route('orders.index', absolute: false));

        // The client cell (name and note) and the row's five cells: Products, Ordered, To deliver, Delivered and Status.
        // Status is the hand-set order status (Confirmé by default since INV-32), not the automatic delivery state.
        // The date is left out, so the test runs on any day whatever the locale's date format.
        $page->assertScript(<<<'JS'
        (() => {
            const row = document.querySelector('table tbody tr');
            if (!row) {
                return '';
            }

            const cells = Array.from(row.querySelectorAll('td'));
            const client = cells[0];
            const name = client?.querySelector('p')?.innerText.trim() ?? '';
            const note = client?.querySelector('p[title]')?.innerText.trim() ?? '';
            const figures = cells.slice(1, 6).map((cell) => cell.innerText.replace(/\s+/g, ' ').trim());

            return `${name} || ${note} || ${figures.join(' | ')}`;
        })()
        JS, 'Boutique Lina || Deliver before 30 Oct, in 2 boxes || 50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5) 30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5) | 80 | 80 | 0 | Confirmé');
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 1024 px, two rows', function () use ($page) {
        $page->resize(1024, 900);
        $page->assertScript(orderFiltersLayout(1024, false), 'ok');
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 768 px, two rows', function () use ($page) {
        $page->resize(768, 900);
        $page->assertScript(orderFiltersLayout(768, false), 'ok');
    }, $page);

    GoldenPathStep::run('orders list: the filter bar at 1280 px, one row', function () use ($page) {
        $page->resize(1280, 900);
        $page->assertScript(orderFiltersLayout(1280, true), 'ok');
    }, $page);

    GoldenPathStep::run('orders list: choose Réalisation from the first row status', function () use ($page, $browser) {
        // INV-32, AC-2: the status pill is the row's only combobox. Its accessible name carries the date, so it is reached by
        // role inside the row, never by name; choosing it saves at once through PATCH orders/{order}/status.
        $browser->locator('table tbody tr')->first()->getByRole('combobox')->click();
        $browser->getByRole('option', ['name' => 'Réalisation', 'exact' => true])->click();

        $page->assertSee('Status changed to Réalisation.');

        // The row stays (no reload) and its status cell — the sixth td, after Client, Products, Ordered, To deliver and
        // Delivered — reads the new word.
        $page->assertScript(<<<'JS'
        (async () => {
            const read = () => {
                const row = document.querySelector('table tbody tr');
                const cell = row?.querySelectorAll('td')[5];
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
