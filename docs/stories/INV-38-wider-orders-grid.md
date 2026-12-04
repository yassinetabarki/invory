---
id: INV-38
title: The wider Orders grid
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-11-30
tags:
  - story
  - orders
---

# INV-38 · The wider Orders grid

> [!abstract] Description
> As a **workshop owner**, I want **the Orders page as a wide grid with the client's phone, the delivery city and address, the products
> and the total price**, so that **I can work my orders like a spreadsheet without opening each one**.
> It adds the eleven columns in the human's order, the pinned Date/Full name/actions and the labelled sideways scroll, Date and Status
> sorting, the states and the compact phone card. The data it shows — the per-order **City** and **Address 1** and the **Total price** —
> is **INV-39**, built first; the **Order status** pill, picker and filters are **INV-32**, already built. The screens are in the same
> approved [INV-32 UI card](INV-32-orders-grid-ui.md), amended 2026-12-03, and the [design record](../design/specs/INV-32-orders-grid.md).
> This card is **the wider grid only**. The delivery City/Address, the price snapshot, the form City/Address/prices and the order page
> price/**Deliver to** are **INV-39**. This card does not add or change the status pill, picker or filter; the search stays today's
> (client, product or note); there is no column chooser and no status history. It shows what INV-39 stores and changes no stock, units
> or sales.
> It doesn't add an Address 2, a per-order source, a typed price, a discount or a delivery fee.
> The human approved the original card on 2026-11-30; the split into INV-39 and this grid-only card, and this trimmed card, were
> approved on 2026-12-01. The Technical work was approved on 2026-12-03; the tech-lead APPROVED all four steps and the `7ac623a` fix
> round, which closed the loading focus/scroll, coarse-pointer 44, growing Total and sr-only **Empty**. The human accepted the delivered
> card after the click-through on 2026-12-04; it is `Done`. Accepted notes: pagination loading, the status-desc Sort select wording, and
> the 12-digit PostgreSQL visual gap.
> The `## Technical work` section below covers this grid-only card; INV-39's data and INV-32's status are already built.

> [!info] How it works today
> Today the Orders list is the compact table with INV-32's **Order status** pill and its **Delivery**, **Order status** and **Client**
> filters; **Products**, **Ordered**, **To deliver**, **Delivered** and Edit/Delete remain. It has no **Phone**, **City**,
> **Address 1**, **Total price** or **Source** column. INV-39's delivery City/Address and price snapshot are stored and shown on the
> order page; this card widens the list into the grid, adds Date/Status sorting and the compact phone card, and displays that data.
> The client page keeps its compact table.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled, no address, no price. The test example and the demo rule are
> in INV-39; the tests set the card's Indigo/89/69/TND 6,520/Instagram values, and the demo catalogue is untouched.

## Acceptance criteria

- [x] **AC-1 · The grid and its eleven columns.** At 1024 px and wider, Orders shows one row per order with **Date · Full name · Phone ·
  Status · City · Address 1 · Product and variant · Total price · Note · Source · Quantity** and the actions, in that order. Boutique
  Lina's order reads: Date **15 Oct 2026**; Full name **Boutique Lina** (a link); Phone **71 234 567**; Status **Réalisation** (the pill
  built in INV-32; this card does not change it); City **Tunis**; Address 1 **12 Rue de Marseille**; Product and variant
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)** and **30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5)**;
  Total price **TND 6,520.000**; Note **Deliver before 5 Nov, call before.**; Source **Instagram**; Quantity **80 units**, then
  **70 to deliver · 5 delivered · 5 cancelled**. All eleven columns are always shown, there is no Columns button, a page holds 25
  orders, and below 1024 px the cards show instead of the grid. An empty Address 1, City or Note reads **—**; a client with no source
  reads **Not set**. The City, Address 1 and Total price are INV-39's saved values; this card only displays them.
  ✅ 2026-12-04 · a 36b7e6d, c e79d129, fix 7ac623a
- [x] **AC-2 · The pinned columns, the sideways scroll and the states.** At 1024 and 1440 px, when the owner scrolls the grid sideways,
  Date, Full name and the actions stay in place, the header row stays, and the page itself never scrolls sideways. The middle is one
  labelled region ("Orders, all columns") reachable with Tab and the arrow keys, and a focused cell never hides under the header.
  **Scroll sideways for more columns.** shows only while the grid overflows. The loading state shows the header, totals, filters, column
  headers and five skeleton rows; the error reads **Couldn't load the orders.** · **Try again**; no orders reads **No orders yet** ·
  "Record a client's order to keep track of what you've promised to make." · **New order**; no open order reads **No open orders** ·
  "Every order has been delivered or cancelled." · **Show all orders**; no match reads **No orders match your filters** · "Try a
  different client, delivery, order status, product or note, or clear the filters." · **Clear filters**. The filters are hidden only
  when the workshop has no orders at all.
  ✅ 2026-12-04 · c e79d129, d 753a2c9, fix 7ac623a
- [x] **AC-3 · Products, quantity and long content.** The Product and variant cell lists one line per product with its quantity and
  variants; with five products it shows the first three and **+ 2 more products**; each line is the INV-13 wording, e.g.
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**. Quantity is the order's total units, e.g. **80 units**, then **70 to
  deliver · 5 delivered · 5 cancelled**; a part with zero is left out. A 100-character name cuts with `…` in one line (the link's name
  is full); a long address cuts with `…`; the note stops at two lines; a 7-digit quantity fits; money never cuts or wraps — the column
  widens and the grid scrolls.
  ✅ 2026-12-04 · a 36b7e6d, c e79d129, fix 7ac623a
- [x] **AC-4 · Sorting, the search and the filters.** The default is **Newest first**. The **Date** and **Status** headers sort: Date
  newest first, a second press oldest first; Status follows the thirteen's order (**Confirmé** first) and a second press reverses it.
  No other column sorts. On a phone, **Sort** offers **Newest first**, **Oldest first** and **Order status**. The search stays
  **Search client, product or note** and matches today's fields — client, product and note, not the phone. The Client filter stays; the
  **Delivery** and **Order status** filters are INV-32's and this card does not add or change them. The sort and filters stay in the web
  address; there is no column chooser.
  ✅ 2026-12-04 · b cc6471b, d 753a2c9, fix 7ac623a
- [x] **AC-5 · The compact phone card and dark mode.** At 375 px each order is one compact card: the **full name** (a link) and the
  **Order status** pill; the date **15 Oct 2026**; the **Total price** **TND 6,520.000**, or **No price**; the first product with its
  variants, e.g. **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**, then **+ 1 more product**; **Edit** and **Delete** at 44 px.
  The card does not show the phone, city, address, source, note, the other products or the progress counts — those are on the order
  page. Pressing the pill opens the existing **Order status** sheet from INV-32 at 44 px; this card does not change that sheet. If the
  name and pill do not fit, the pill moves under the name and the word is never cut. At 320 px nothing scrolls sideways. In dark mode
  the card, the pill and the muted lines meet 4.5:1, and no colour alone carries a meaning.
  ✅ 2026-12-04 · d 753a2c9, fix 7ac623a

---


## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 4 commits
> Tech-lead · 2026-12-03 · approved 2026-12-03 · delivered 2026-12-04 (753a2c9, 7ac623a)
> Why complex: the wide grid's pinned columns and sideways scroll are the costly part, and the card also adds Date/Status
> sorting, the phone card and the loading/error states. The 2026-12-01 split leaves this half without a migration or price
> snapshot, so the card's **M** holds — at the top of M; c is the heavy step.

### In short
The Orders list first gets the client details it needs per row: `OrderBook::list()` eager-loads the client, so the existing
`client_details` prop carries her phone and source label on the list without an N+1. The server then accepts
`sort=date|status` and `direction=asc|desc` (default newest first), with Status following the thirteen's fixed order through a
CASE, not the alphabet; the existing Date index serves the default and no index is added for the small status sort. The
frontend builds the eleven-column grid with sticky Date, Full name and actions, a named sideways-scroll region, the
**Scroll sideways for more columns.** line, the status pill and the server's money. A compact 375 px card replaces the grid
below 1024 px; **Sort** sits in the 768–1279 filter bar and the phone Filters sheet, while the Date/Status header buttons sort at
1024 px and up, so 1024–1279 has both. Loading/error/empty/no-open/no-match states complete the page. The client page keeps its
compact table and reads the same payload; no stock, sale, unit or tracker changes.

### Steps

| Step        | What it does                                                | Proves                 | Lane     | Who                | Size       |
| ----------- | ----------------------------------------------------------- | ---------------------- | -------- | ------------------ | ---------- |
| **INV-38-a** | The client details on the Orders list                      | AC-1, AC-3             | CRITICAL | Backend            | ~160 lines |
| **INV-38-b** | Date and Status sorting on the server                      | AC-4                   | CRITICAL | Backend            | ~220 lines |
| **INV-38-c** | The wide desktop grid, pinned and scrolling                | AC-1, AC-2, AC-3       | CRITICAL | Frontend           | ~400 lines |
| **INV-38-d** | The compact phone card, Sort and the states                | AC-2, AC-4, AC-5       | CRITICAL | Frontend + browser | ~320 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. No database
change: no migration, no new index and no PostgreSQL parity run are needed. `composer test:browser` runs at c (desktop grid) and d
(phone card), keeping the suite at 8/8. Line estimates are production code; tests add roughly the same.

#### INV-38-a · The client details on the Orders list
**Commit:** `feat(orders): client phone and source on the Orders list (INV-38-a)`

**Tests**
- `OrderClientTest`: the Orders list and the client page now carry each order's `client_details` (phone, source and source label);
  the Edit order payload still leaves them null and keeps `client_id`; the show page's client line is unchanged.
- `OrdersIndexTest`: a list row exposes `client_details.phone` and `client_details.source_label`; an order whose client has no
  source is represented as `source_label: null` (the grid prints **Not set**).
- No browser test yet.

**What to build**
- `OrderBook::list()` eager-loads `clientRecord` with the lines and their products. One relation, no per-row query; the existing
  `OrderResource` already sends `client_details` when the relation is loaded, so no new field and no new query in the Resource.
- Update the `OrderBook` and `OrderResource` docblocks: `client_details` is now for the order page **and** the Orders/client lists;
  Edit order still leaves it null and reads `client_id`/the kept `client` name.
- `resources/js/types/domain.ts`: update the `Order.client_details` comment only (it is no longer "order page only"); do not add a
  field and do not change the `ClientRef` shape.
- Update the existing `OrderClientTest` expectation that the lists leave details out; it now asserts the actual client details.
  Keep the client-page table's own tests and the show page's `client_details` assertion.

> [!example]- Files (5)
> - `app/Services/Orders/OrderBook.php`
> - `app/Http/Resources/OrderResource.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Clients/OrderClientTest.php`
> - `tests/Feature/Orders/OrdersIndexTest.php`

#### INV-38-b · Date and Status sorting on the server
**Commit:** `feat(orders): Date and Status sorting on the Orders list (INV-38-b)`

**Tests**
- `OrdersIndexTest`: default `sort=date&direction=desc` is newest first; `date asc` is oldest first; `status asc` follows the
  thirteen's order (Confirmé first) and `status desc` reverses it; both directions apply to the same set; invalid values fall back
  to the default or are refused as the request contract says.
- `orders/index.test`: the page fixture's `filters` carries `sort: 'date'` and `direction: 'desc'`; no page behaviour changes yet.
- No new pgsql test: no schema or index change; the existing Date index is used and the Status CASE is evaluated over 25 rows.

**What to build**
- `IndexOrderRequest`: accept `sort` in `date|status` and `direction` in `asc|desc`; normalise the missing values to
  `date`/`desc`; `filters()` returns both keys with the rest of `OrderFilters`.
- `OrderBook::list()`: add the sort/direction arguments after the client id, keeping the client page's four-argument call working
  with the default. Date orders by `ordered_on` and `id` in the requested direction, using the existing
  `(workshop_id, ordered_on, id)` index. Status orders by a `CASE` built from `App\Enums\OrderStatus::cases()` in the fixed
  thirteen order — never alphabetically — then by date/id as the tie-break. No new index is added.
- `OrderController::index`: pass `$filters['sort']` and `$filters['direction']` to the list. `ClientController` keeps its present
  newest-first behaviour and its compact table; no Sort there.
- `resources/js/types/domain.ts`: `OrderFilters` gains `sort: 'date' | 'status'` and `direction: 'asc' | 'desc'`. The URL omits the
  defaults (`sort=date`, `direction=desc`) while the server's normalized `filters` always carries both; the sort stays bookmarkable.

> [!example]- Files (6)
> - `app/Http/Requests/Orders/IndexOrderRequest.php`
> - `app/Services/Orders/OrderBook.php`
> - `app/Http/Controllers/OrderController.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrdersIndexTest.php`
> - `resources/js/pages/orders/index.test.tsx`

#### INV-38-c · The wide desktop grid, pinned and scrolling
**Commit:** `feat(orders): the eleven-column Orders grid (INV-38-c)`

**Tests**
- New `orders-grid.test`: one row per order with **Date · Full name · Phone · Status · City · Address 1 · Product and variant ·
  Total price · Note · Source · Quantity** and actions, in that order; the status pill (no muted Delivery line — INV-32's decision
  keeps that on the order page/tracker); **—** for empty City/Address/Note; **Not set** for no source; **No price** for no total; first
  three products then **+ N more products**; the quantity line; long name/address/note truncation and money never wraps.
- `orders/index.test`: the Orders page renders the desktop grid instead of the old table; filters, totals, pagination and the
  status pill still work; the client page still uses its compact table.
- The grid tests cover 25 rows, `aria-sort` on Date and Status only, the **Sort by date**/**Sort by status** names, the named
  region **Orders, all columns**, the **Scroll sideways for more columns.** line and the pinned cells.
- Browser `OrderGoldenPathTest`: the list assertions change from the simple table to the grid, keeping the status-pill PATCH
  assertions, the existing order/status flow and `assertNoJavaScriptErrors`; 8/8.

**What to build**
- New `resources/js/components/orders/orders-grid.tsx`: a real table with the eleven columns and actions, one row per order.
  Date, Full name and actions are sticky left/left/right; the header row is sticky; the middle is one focusable region named
  **Orders, all columns**; **Scroll sideways for more columns.** appears only while the region overflows. Use the INV-32
  `OrderStatusPill` (with the thirteen options), `formatOrderLineCells`, `formatMoney`/`formatCount` and the client page's existing
  wording. Money is formatted, never computed; no column chooser.
- `orders/index.tsx`: render `OrdersGrid` at `lg` and keep the existing `OrdersTable` for the narrow view until d replaces it with
  the compact card. Keep the page header, totals, filters, paging, delete dialog and the status PATCH flow. Add the sort state from
  the server filters and the Date/Status header callbacks to the URL through the existing `visit`/router pattern; the grid receives
  `sort`, `direction`, `onSort`, `orders`, `orderStatuses` and `onDelete`.
- `resources/js/pages/orders/index.test.tsx`: update the page fixtures for the new `filters` fields and the grid; keep the existing
  status/filter/pagination tests.
- Browser: update `tests/Browser/OrderGoldenPathTest.php`'s list section to the grid, including the first row's columns and the
  status pill; keep the PATCH and order-page assertions. The exact pinned/scroll checks at 1024/1440 are browser work, not jsdom.
- No `orders-table.tsx` change: it stays the client page's compact table and the narrow Orders fallback until d.

> [!example]- Files (5)
> - `resources/js/components/orders/orders-grid.tsx`
> - `resources/js/components/orders/orders-grid.test.tsx`
> - `resources/js/pages/orders/index.tsx`
> - `resources/js/pages/orders/index.test.tsx`
> - `tests/Browser/OrderGoldenPathTest.php`

#### INV-38-d · The compact phone card, Sort and the states
**Commit:** `feat(orders): the compact phone card, Sort and the grid states (INV-38-d)`

**Tests**
- New/extended `orders-grid.test`: at 375 px the compact card shows the full-name link, **Order status** pill, date, total/No price,
  first product with variants, **+ N more product(s)** and Edit/Delete at 44 px; no phone, city, address, source, note, other
  products or progress counts; 320 px does not scroll sideways; dark-mode classes use tokens. The INV-32 status sheet still opens
  from the pill.
- `orders/index.test`: **Sort** offers **Newest first**, **Oldest first**, **Order status** in the phone Filters sheet and the
  768–1279 filter bar, and is absent from the 1280+ bar; the Date/Status header buttons are present from 1024 px, so 1024–1279
  has both. The URL/default and combination with Delivery/Order status/Client/search work; Sort does not count in the Filters
  badge. Loading shows the header, totals, filters, column headers and five skeleton rows; error reads **Couldn't load the
  orders.** · **Try again**; the no-orders/no-open/no-match states keep the card's exact words; filters are hidden only when the
  workshop has no orders.
- Browser `OrderGoldenPathTest`: add the 375 px compact-card assertions (name/pill/date/price/first product/**+ 1 more**), keep
  the desktop grid and status-PATCH assertions, and stay 8/8.

**What to build**
- `orders-grid.tsx`: the `<1024 px` compact card: name link + `OrderStatusPill`; date; total/No price; first product line;
  `+ N more product(s)`; Edit/Delete at 44 px. The pill keeps INV-32's existing sheet; no change to that component. No phone/city/
  address/source/note/progress on the card. 320 px no sideways scroll; tokens only, no hard-coded colour.
- `orders-filters.tsx`: add **Sort** to the phone Filters sheet and the 768–1279 bar; the Date/Status headers cover 1024 px and up,
  so 1024–1279 has both. At 1280+ the bar carries no Sort (the headers do). Options **Newest first**/**Oldest first**/**Order
  status**; the active count excludes Sort. Map to `date desc`, `date asc` and `status asc`.
- `orders/index.tsx`: replace the narrow `OrdersTable` fallback with the phone card; own the sort state, loading/error flags and
  the five-row skeleton; use the existing page header/totals/filters while loading; keep the empty/no-open/no-match states and the
  existing paging/delete dialog. The five skeleton rows are the grid/card skeleton, no words or spinner.
- Do not change `OrderStatusPill`, the PATCH endpoint, `OrderResource`, the client page or the order page.
- The browser suite runs once after d; the 375 card and the 1024/1440 pinned/scroll checks are the browser evidence.

> [!example]- Files (6)
> - `resources/js/components/orders/orders-grid.tsx`
> - `resources/js/components/orders/orders-filters.tsx`
> - `resources/js/pages/orders/index.tsx`
> - `resources/js/components/orders/orders-grid.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`
> - `tests/Browser/OrderGoldenPathTest.php`

### Contract (frozen before dispatch)

**Routes and data**
- No new route. `GET orders.index` accepts `sort=date|status` and `direction=asc|desc`; missing/blank values normalise to
  `date`/`desc`. `IndexOrderRequest` validates them; `OrderController::index` passes them to `OrderBook::list()`. The client page's
  orders keep newest first and its compact table; it accepts no sort parameter.
- `OrderBook::list()` keeps its first four arguments and adds optional sort/direction at the end; `ClientController` needs no call
  change. The Date order uses the existing `(workshop_id, ordered_on, id)` index. Status uses a `CASE` built from
  `OrderStatus::cases()` in the fixed thirteen order; no new index and no migration. Tie-break is date/id after the status.
- `OrderBook::list()` eager-loads `clientRecord`; `OrderResource` continues to send `client_details` when loaded. The Orders list and
  client page therefore carry `client_details` (phone, city, source, source label); Edit order keeps it null. No new
  `Order`/`OrderLine` fields, no `prices_saved_at` and no price computation.

**Props and types**
- `OrderFilters` gains `sort: 'date' | 'status'` and `direction: 'asc' | 'desc'`; `OrdersIndexProps.filters` is the only prop
  shape affected. `Order` and `OrderLine` keep the INV-39 fields; `client_details` is now list-visible, not show-only.
- The grid receives `orders`, `orderStatuses`, `sort`, `direction`, `onSort`, `onDelete` and, in d, the loading flag. The phone
  Filters sheet receives `sort`/`direction` and `onSortChange`; the active count ignores Sort.
- Search, Delivery, Order status and Client filter shapes stay as they are. The default filter set is still Delivery **Open
  orders**, Order status **All statuses**, no client, no search, newest first.

**Screens**
- The eleven headers and cells, pinned Date/Full name/actions, sticky header, named region, **Scroll sideways for more columns.**,
  25 rows, no column chooser; empty City/Address/Note **—**, no source **Not set**, no total **No price**, partial total with the
  spec's muted **1 product has no price.**
- Date and Status headers sort at 1024 px and up, no other column. **Sort** is also in the 768–1279 filter bar and the phone Filters
  sheet, so 1024–1279 has both controls; at 1280+ the headers alone sort. The compact card is the only list below 1024 px; the client
  page's table is unchanged.
- Loading/error/empty/no-open/no-match exact words from the card; filters hidden only when there are no orders.

### Decisions
- **Size M confirmed; the work is Complex.** The split removed the migration, snapshot and order-page work; what remains is the
  costly pinned/scroll grid plus sorting and the phone card. Four commits keep each reviewable; c is the largest.
- **Use `client_details` on the list rather than new fields.** The existing `ClientRef` already has phone and source label; loading
  the relation once gives the grid both without adding `client_phone`/source fields, changing fixtures or duplicating the client
  shape. The client page receives the same details but its table does not show them. The one extra eager load is the contract cost.
- **No migration or index.** Date sorting reuses the existing index; Status uses the fixed CASE over 25 rows. A status index would
  not serve the CASE order and is not worth it. No PostgreSQL parity run is needed; the normal full suite still runs.
- **Sorting lives in the URL and the server.** The page normalises `sort`/`direction`, omits the defaults from the URL, and keeps
  the existing `visit`/partial-reload behaviour. Date header: newest first then oldest; Status header: Confirmé first then reverse;
  phone/tablet options map to date desc, date asc and status asc. Headers sort at 1024+; the Sort bar is 768–1279; both are available
  at 1024–1279; 1280+ uses the headers alone.
- **The grid is a real table, not a CSS imitation.** Sticky Date/Full name/actions and header, one labelled keyboard-reachable
  scroll region, `aria-sort` only on Date/Status. The client page's compact table is untouched.
- **The phone card is compact by design.** Name/pill, date, total, first product + N, and the card's Edit/Delete; no client details
  or progress. 320 px no sideways scroll; tokens only for dark mode.
- **No stock, sale, unit or tracker write.** The grid reads the order/client payload; the status pill keeps its existing PATCH
  endpoint and filters.

### Order
`INV-38-a` (list client details) → `INV-38-b` (server sorting) → `INV-38-c` (desktop grid + desktop browser) → `INV-38-d`
(phone card, Sort, states + phone browser). a and b are backend-only and may be one backend agent; c and d are the same frontend
agent. c starts after b (the grid's headers need the sort contract); d starts after c. No parallel frontend work: both touch
`orders/index.tsx` and the same browser file. No pgsql.

### Risks
- **The client list payload changes.** `OrderClientTest` currently asserts `client_details` is null on the lists; a now intentionally
  loads it. Update that test and the Resource docs; the client page's compact table must not start showing client details.
- **Sticky grid and browser layout.** Pinned cells, sticky header, the named region, focus/arrow scroll and the **Scroll sideways**
  line are browser-tested at 1024/1440; jsdom cannot prove scrollWidth. Long names/addresses/notes, 25 rows and the largest money
  must not push the page sideways.
- **Sorting contract.** The Status CASE must follow the enum's thirteen order, not the alphabet; date/id tie-breaks and the URL
  default are fixed above. A wrong direction or a stale filters fixture breaks the browser/URL. Headers sort at 1024+, the Sort bar
  is 768–1279, and 1024–1279 deliberately has both.
- **Phone card Edit/Delete.** AC-5 and the approved decision require Edit/Delete at 44 px on the compact card; the card still hides
  phone, city, address, source, note and progress. The name remains the link to the order.
- **Partial total in the grid.** The Total price cell shows the saved amount or **No price**, plus the muted **1 product has no
  price.** when the order is partial; it never computes money.
- **No migration, no pgsql.** Any hidden DB assumption (a status index or a new column) would be a scope change; the plan uses the
  existing columns and index only.
- **The client page and INV-32.** The compact client table, the status pill, both filters and the PATCH flow stay exactly as they
  are; the grid must not regress the one-click status change or the 375 filters.
