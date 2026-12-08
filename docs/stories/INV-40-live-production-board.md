---
id: INV-40
title: Live production board
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-12-04
tags:
  - story
  - production
  - orders
---

# INV-40 · Live production board

> [!abstract] Description
> As a **workshop owner**, I want **the TV board the private link opens to show what is being made and which orders just came in, and
> to refresh itself**, so that **my team sees the workshop floor from the TV and nobody has to refresh or sign in**. The board is the
> page the **TV link** (INV-27) opens; it reads the Progress batches by phase and the current open orders and writes nothing.
> The board header is **Live production** (no workshop name; human decision 2026-12-04). The link, the **Open on TV** dialog, its
> look, its lifecycle, its public access and its revocation are **INV-27**. The screens are in the approved
> [[INV-27-live-production-ui]] (amended 2026-12-04); the UI card's link/dialog half belongs to INV-27. This card is the board half.
> Left out: anything to press or type on the TV, moving or starting a batch or unit from the board, per-unit cards/codes (INV-17),
> sound, charts, history, late-order rules, several links or TVs per workshop, the workshop name, the hand-set **Order status**, the
> order's delivery **City**, **Source**, phone, address, price and note. The board changes nothing: no stock, unit, batch, order,
> status or price write.

> [!success] Done 2026-12-08
> Accepted by the human after the click-through. Code a `ef720fd` (the restock marker), b/c `ad7d51a` (data, caps, orders), d/e/f
> `671b3f9` (the page, production and orders zones), g `52c42a7` (public security and browser); docs `50cbc28`; test fixes `2b3de13`
> (pgsql barcode) and `7e81301` (product-form flake). The designer's re-review PASS closed the whole-card tint/outline and the 1,059 px
> busy state. Gates: `composer test` 3,604 (3,493 passed, 111 skipped), pgsql 3,604 (3,600 passed, 4 skipped), browser 17/17 (387
> assertions), Vitest 1,810, check 445/438, types, build.

> [!info] How it works today
> **Progress** (INV-5) has the production phases, the phase tiles and a table per product; **Start batch** creates batches, and
> **Scan** opens the Scan page, where a ticket's batch or a unit label moves through the workshop's phases (INV-15/17/31/34). A move
> joins the batch of the same start already in that phase, or splits off a batch when none is there; **Put in stock** adds the
> finished units to the stock and Undo batch/Undo restock reverses it. Each batch keeps its number, product, colour, size, units and
> since; per-unit codes never appear as cards. The Progress card reads "All phases 26 · In cutting 7 · Sewing 15 · Finishing 4".
> **Orders** is now the wide eleven-column grid (INV-38): Date, Full name, Phone, the hand-set **Order status** (INV-32), City,
> Address 1, Product and variant, Total price (INV-39), Note, Source and Quantity, with the **Delivery** and **Order status** filters.
> The order page keeps the Order tracker (INV-14) and shows the hand-set status read-only and **Deliver to**; the client page keeps its
> compact table. An order's automatic delivery state is still worked out from its units; the hand-set Order status is only a label.
> There is no TV link and no board yet: production is read on Progress, new orders on Orders, and someone refreshes the screen by hand.
> INV-27 adds the private link and the **Open on TV** access; this card adds the board page's content. The approved UI card was drawn on
> 2026-11-12, before the hand-set Order status, the delivery City, Total price and Source; the human decided on 2026-12-04 that the
> board header is **Live production** (no workshop name), shows the **client's own city**, does **not** show the hand-set **Order
> status** and does **not** show **Source**.

## Acceptance criteria

- [x] **AC-2 · The board and the production zone.** At 1920×1080 (the TV) and 1440×900, the board is a bare page: no sidebar, no menu,
  no breadcrumb, no button, no link, nothing to focus. Header: **Live production**; **26** **units in production**;
  **7 batches · 2 products · oldest since 25 Oct 2026**; **Put in stock today** **38 units**; **Fri 30 Oct 2026** **14:32**;
  **● Updated just now**. The production zone is left, one column per step in path order: **In cutting** **7 units · 3 batches**,
  **Sewing** **15 units · 3 batches**, **Finishing** **4 units · 1 batch**; **Put in stock** is not a column. Each column has a card
  per batch, oldest first: its number **B-0150**, since **5 days** / **1 day** / **today**, the product's photo (48 px, initials
  **DJ** on grey when none), the product name, the units **4 units**, the colour swatch and **Indigo · M** (**Indigo** alone for a One
  size product; **Indigo · size 38** for a digit size); a deleted product reads **Denim Jacket (deleted)**. The board shows the current
  batches by phase, including batches split or joined by INV-31/17; it never shows unit codes or per-unit cards. It does not show the
  hand-set Order status, the delivery City, Source, phone, price or note. Nothing on the board can be pressed; the board writes nothing.
  ✅ 2026-12-08 · 671b3f9, 52c42a7
- [x] **AC-3 · New orders and Waiting.** **New orders** reads **1 in 48 h · 2 units** for Amira Ben Salah's order of 28 Oct, recorded
  today at 14:31 (Denim Jacket Indigo S 1 · M 1; the shelf holds Indigo S 2, M 0). Its card reads **Amira Ben Salah · Tunis · 2 units**;
  **Denim Jacket · Indigo S 1 · M 1**; **Ordered 28 Oct · recorded today 14:31 · waiting 2 days**; and the shelf line
  **On the shelf: 1 of 2 units** (otherwise **On the shelf: all 3 units** or **On the shelf: none**). The city is the **client's own
  city**; the order's delivery City and Address are not shown; an order with no client record shows the name and the units with no
  city, never a dash. The card does not show the hand-set Order status, Source, phone, price or note. **New** means recorded in Invory
  in the last 48 hours, a rolling window by `created_at` (not whole days), newest first, not dated in the last 48 hours; the order date
  is the one the owner typed. Units are the units still
  **To deliver**; a delivered or cancelled unit is not counted. Up to 3 cards, then **and 2 more new orders**; up to 4 products on a
  card, then **and 2 more products** (one left reads **and 1 more new order** or **and 1 more product**). A new order dated today reads
  **Ordered today · recorded today 14:31** with no waiting part;
  waiting counts whole days from the order date. The recorded part reads **today 14:31** for an order recorded today,
  **yesterday 14:31** for one recorded yesterday, and **28 Oct 14:31** before that. (The recorded time and the day words follow Invory's
  clock and day; only the header's date and clock are the TV's.) **Waiting** reads **0 older orders** (or the count):
  the open orders recorded more than 48 hours ago with nothing delivered yet (automatic **Not started**), oldest first, one line each:
  **Concept Store Nour · Tunis · 120 units · 6 days**; up to 3 lines, then **and 5 more waiting** (one left reads
  **and 1 more order waiting**); with none,
  **No older order is waiting.** An order with any delivered unit is being served and shows in neither list; a delivered or cancelled
  order shows nowhere. A partially cancelled order with `delivered = 0` and units still **To deliver** stays open and may appear in either
  list; its cancelled units are not counted. The shelf line compares each colour and size of that order with the finished stock now, for
  that order alone; the shelf is not set aside. The hand-set Order status does not change these rules; the board uses only the automatic
  delivery state.
  ✅ 2026-12-08 · ad7d51a, 671b3f9
- [x] **AC-4 · It updates by itself, read-only.** The board asks for the whole board every 15 seconds. When B-0148 is moved to
  Finishing on Progress, within 15 seconds its card is in the Finishing column with **Just moved** for 2 minutes; the whole card gets
  the info tint and the Denim outline, and the pill its word; a new batch In cutting shows **Just started** and a newly recorded order
  shows **Just arrived**, each for 2 minutes, with the same tint and outline. Nothing blinks or uses sound;
  the pills leave at the first refresh after the 2 minutes. When B-0148 is put in stock, its card leaves and **Put in stock today**
  rises by 4 units (38 to 42); undoing that restock takes the 4 units off again. The counter counts from the start of Invory's day and
  counts only units put in stock by **Put in stock**, from Progress or from Scan, never a manual restock. A unit label or ticket moved
  by Scan (INV-17/34) joins its batch under INV-31; the batch's units update at the next refresh, and no unit card appears.
  **Just moved** is a batch that changed phase, forward or back; a unit that joined a batch and a batch split off in a step carry no
  pill. Moving, starting, recording, putting in stock and changing a status are done on Progress and Orders as today; the board only
  shows them and writes nothing. The look is the one stored on the TV
  link by INV-27; the board renders it.
  ✅ 2026-12-08 · ef720fd, ad7d51a, 671b3f9
- [x] **AC-5 · Many batches, long content and the orders limits.** At 3 steps a column shows up to 3 photo cards, at 4 steps up to 2,
  then **and N more batches**, oldest first, so the ones left out are the newest. When any column holds more than 5 batches, every
  column switches to compact cards: number · product · swatch and colour · size · units · since, up to 3 in a column, then
  **and 13 more batches** for a column of 16. At 5 to 7 steps every card, whatever the batch count, is a 3-line card in 20–24 px type —
  line 1 the number and the units; line 2 the product name shortened with **…**; line 3 the swatch, colour · size and the since —
  96 px tall at 5 to 6 steps (108–118 px with the pill) and 130 px at 7 steps (142 px with the pill), where line 3 wraps; when all three
  cards in a column carry the pill, a card reaches 162 px. The pill adds its line, never dropped and never replacing the since. A column
  shows the 3 oldest, then **and 13 more batches** for a column of 16; the columns narrow, the cards drop the photo, the units and
  since never shortened. At 5 to 7 steps the step head keeps its full name on two lines; the outer margins are 24 px and the header/head
  spacing is 20 px tighter, so the busy worst case — a wrapped name, three pills and 3-digit units — is 1,059 px, inside 1080; no step
  name is shortened. On the orders side: up to 3 new orders then
  **and 2 more new orders**; up to 3 waiting lines then **and 5 more waiting**; up to 4 products on a card then **and 2 more products**
  (one left reads **and 1 more batch**, **and 1 more new order**, **and 1 more order waiting** or **and 1 more product**).
  A 60-character product name wraps on two lines then ends with **…**; a 100-character client name ends with **…** on one line;
  7-digit counts fit; a compact card shortens the name and never the units or since. Nothing scrolls sideways.
  ✅ 2026-12-08 · ad7d51a, 671b3f9, 52c42a7
- [x] **AC-6 · Empty, loading, lost connection and first-load failure.** While loading (first paint), the header words show at once with
  grey placeholders for the headline, the counter, the column heads and the first card of each column; no spinner. With no batch:
  **0 units in production** · **No batch in production** · **Nothing in production** · "Batches started on Progress show here, phase
  by phase, as soon as they are cut." The orders zone, the counter and the clock stay. With no new order: **New orders** ·
  **0 in 48 h · 0 units** · **No new orders** · "Orders of the last 48 hours show here when they arrive." With nothing waiting:
  **Waiting** · **0 older orders** · **No older order is waiting.** An empty step stays as a column: **Pressing** ·
  **0 units · 0 batches** · **Nothing in Pressing**. When the server cannot be reached, within 15 seconds an amber band reads
  **Connection lost. This board shows what was happening at 14:32. It tries again every 15 seconds.**; the figures and cards stay,
  nothing dims; after 2 minutes it reads **Connection lost for N minutes. Last update 14:32. Check the Wi-Fi of this screen, or reload
  the page.** (the UI card's example reads **4 minutes**); the band leaves at the first refresh that works. If the board cannot load at
  all: **Couldn't load the board.** · "Trying again every 15 seconds. Check the Wi-Fi of this screen if this stays." Nothing to press.
  The link's switched-off/unknown notice is INV-27's public access; no board content renders for it.
  ✅ 2026-12-08 · 671b3f9, 52c42a7
- [x] **AC-10 · TV layout, accessibility and auto-refresh.** At 1920×1080 the board is the bare page with 40 px outer margins (24 px at
  5 to 7 steps) and the two
  zones; at 1440×900 it keeps the same proportions. Every word is at least 20 px on the 1920 screen (headline 88, units 48, step names
  36, product and client names 30, colour · size 26, other words 24, pills 20; the 5 to 7-step card is the exception, at 20–24 px).
  At 5 to 6 steps the narrow card is 96 px tall; at 7 steps it is 130 px, 142 px with the pill, up to 162 px when all three cards in the
  column carry the pill, where line 3 wraps.
  Light and Dark meet 4.5:1 for body text and 3:1 for
  large text and UI; no colour alone carries a meaning (the highlight has its word, the shelf line is a sentence, the band has its
  sentence and icon, the swatch sits beside the colour's name, the status dot beside its word). The page has one `h1` ("Live
  production"), an `h2` per step and for **New orders** and **Waiting**, a list per column and a list item per batch; the band is an
  alert announced once; the headline and status line are polite live regions that announce only when their words change, not every 15
  seconds. The board has nothing focusable: Tab does nothing, there is no manual refresh, no pause control, no timeout and no redirect.
  The date and the clock read the TV's own time, so the screen shows the room's clock. The board refreshes every 15 seconds and the
  clock ticks every minute. No sound, chart, history, flashing, blinking or animation beyond an optional 300 ms fade-in that is dropped
  with reduced motion. The board reads only: no stock, unit, batch, order, status or price write.
  ✅ 2026-12-08 · 671b3f9, 52c42a7

## Decisions

- **No hand-set Order status on the TV (human, 2026-12-04).** The board uses only the automatic Delivery state; the thirteen-label
  hand-set Order status stays on the Orders grid and the order page.
- **The client's own city (human, 2026-12-04).** The board shows the client's city, not the order's delivery City; the delivery City
  and Address stay off the board.
- **No Source (human, 2026-12-04).** The board does not show the client's source; Source stays on the Orders grid.
- **No workshop name (human, 2026-12-04).** The board header is **Live production**; no S-46 and no name field.
- **Read-only and link-owned access.** The board writes nothing; the TV link, its look, its dialog and its revocation are INV-27.
  The board uses the link's look and reads the same Progress batches and automatic delivery state.
- **Invory's day is the board's day (product-owner, 2026-12-07).** Invory keeps one clock for every workshop (UTC today, one hour behind
  Tunis, as Restock and Scan already do), so **Put in stock today**, **today** and **yesterday** change at 01:00 in Tunis, when the
  workshop is closed. The 48-hour window is a rolling 48 hours and needs no timezone. A workshop's own timezone is its own story.
- **The clock is the room's (product-owner, 2026-12-07).** The date and the clock read the TV's own time, not Invory's day, so the board
  shows the right time in whatever room it hangs in, Tunisia or elsewhere.
- **Put in stock today counts production wherever it is pressed (product-owner, 2026-12-07).** Put in stock from Progress and from Scan
  are the same act on the same shelf and both count; a manual restock on Restocks corrects stock and never counts.
- **A join and a split are silent on the board (product-owner, 2026-12-07).** The same scan must read the same whether its units joined a
  batch or split one off, so neither carries a pill: only a whole batch changing step reads **Just moved** and only a new batch In cutting
  reads **Just started**. Unit codes and per-unit cards stay off the board (INV-17).
- **The 3–4-step board: a shorter card, 3/2 normal, 3 compact (product-owner, 2026-12-08).** The photo card loses 16 px of photo and a
  little padding and gap; a column shows 3 cards at 3 steps (the 3-step example is 1,047 px) and 2 at 4 (963 px), then **and N more
  batches**. Three 4-step cards would be 1,075 px and their all-long-name worst 1,152, so 4 steps shows 2. The compact card caps at 3 at
  both step counts, 16 → **and 13 more batches**.
- **Three cards in a narrow column (product-owner, 2026-12-08).** At 5 to 7 steps every card, whatever the batch count, is the narrow
  3-line card; at 5–6 steps it is 96 px (108–118 px with the pill), at 7 steps line 3 wraps and it is 130 px, 142 px with the pill, up to
  162 px when all three cards in the column carry the pill. A column shows the 3 oldest, then **and N more batches**: the 7-step
  In-cutting normal is 941 px (1,005 all-pill); the busy wrapped-name all-pill worst is 1,111 px, and the 24 px margins at 5 to 7 and the
  20 px header/head trim bring it to 1,059 px, inside the 1080 screen with no scroll, with the full step names and 3 cards; four
  cards would not fit, and the pill never replaces the since. The head still counts every unit and batch.

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 7 commits
> Tech-lead · 2026-12-07 · approved 2026-12-07
> Why complex: a new unauthenticated data address with a frozen contract, one small schema change on the restock record, the
> day-window business rules of New, Waiting and Put in stock, and the whole TV page with its states.
>
> **INV-27 and INV-40 ship together (human, 2026-12-04).** INV-27's public shell is empty until this board fills it; neither card is
> released on its own. This card only reads: no stock, unit, batch, order, status or price write.

### In short
The TV board reads and never writes. A second public address beside INV-27's link answers the whole board in one go: the batches of
each step, the day's **Put in stock** count, the new orders of the last 48 hours, the older orders still waiting and each new order's
shelf line. The page asks again every 15 seconds and keeps the last answer when the Wi-Fi drops. One small database change names the
production move that made a restock, so the daily counter counts production only and takes an undone restock back off. The INV-27
shell, its look and its dead notice are reused as they are; the board only fills the active page. Every figure, cap and "just" word is
worked out on the server; the page formats and never adds up.

### Steps

| Step         | What it does                                    | Proves                  | Lane         | Who               | Size       |
| ------------ | ----------------------------------------------- | ----------------------- | ------------ | ----------------- | ---------- |
| **INV-40-a** | A marker on the restocks made by Put in stock   | AC-4                    | CRITICAL     | Backend           | ~180 lines |
| **INV-40-b** | The board data: batches by step, totals, pills  | AC-2, AC-4, AC-5        | CRITICAL     | Backend           | ~380 lines |
| **INV-40-c** | The board data: new and waiting orders, shelf   | AC-3, AC-5              | CRITICAL     | Backend           | ~300 lines |
| **INV-40-d** | The TV page: look, 15 s polling, header, states | AC-4, AC-6, AC-10       | NON-CRITICAL | Frontend          | ~320 lines |
| **INV-40-e** | The production zone: steps, batch cards, pills  | AC-2, AC-4, AC-5, AC-10 | NON-CRITICAL | Frontend          | ~350 lines |
| **INV-40-f** | The orders zone: new, waiting, shelf, caps      | AC-3, AC-5, AC-10       | NON-CRITICAL | Frontend          | ~300 lines |
| **INV-40-g** | Public security, the INV-27 tests, browser      | AC-6, AC-10             | CRITICAL     | Backend + browser | ~260 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The migration step and
the final delivery also run `composer test:pgsql`. The last step runs the Pest browser suite (`composer test:browser`) and states its new
total in its handoff. The exact words of every state and card are the UI card's; the page renders them verbatim.

#### INV-40-a · A marker on the restocks made by Put in stock
**Commit:** `feat(production): mark the restocks made by Put in stock (INV-40-a)`

**Tests**
- `RestockSchemaTest`: the column exists, is nullable, points at `production_batch_moves` with `restrictOnDelete`, and a restock made on
  Restocks keeps it null even with the note "From production".
- `PutBatchInStockTest`: the restock it writes names its `Stock` move; a partial Put in stock names it too; the move keeps `scanned`
  false from Progress and true from Scan.
- The F-60 helper: `restockProductionMoveMigration()` is rolled back before the production and restock migrations and brought up after
  them; the workshop membership round trip still passes.

> [!example]- Files (8)
> - `app/Models/ProductRestock.php`
> - `app/Actions/Production/PutBatchInStock.php`
> - `database/migrations/2026_12_07_100000_add_production_batch_move_to_product_restocks.php`
> - `tests/Pest.php`
> - `tests/Feature/Workshops/WorkshopMembershipMigrationTest.php`
> - `tests/Feature/Restocks/RestockSchemaTest.php`
> - `tests/Feature/Production/PutBatchInStockTest.php`
> - `docs/adr/0022-restocks-of-finished-products.md`

#### INV-40-b · The board's production data and its public data address
**Commit:** `feat(production): the live board data with its batches by step (INV-40-b)`

**Tests**
- `TvBoardDataTest` (production): the Progress example reads 26 units · 7 batches · 2 products · oldest since 25 Oct 2026; the three
  steps in path order with 7/3, 15/3 and 4/1; each card oldest first with number, product, colour, size, one-size flag, units and since
  days; a deleted product; an empty step stays with zeros; no batch means zeros and a null oldest; a column over the cap sends the cap
  and its `more`: normal 3 at 1–3 steps and 2 at 4, compact 3 at 1–4, narrow 3 at 5–7. Pinned states: a 3-step column of 4 sends 3 +
  "and 1 more batch"; a 4-step column of 3 sends 2 + 1; a 3–4-step compact column of 16 sends 3 + 13; a 5–7-step column of 16 sends 3 +
  13. Any column over 5 sets `compact`; five steps set `narrow`; `put_in_stock_today` counts today's production restocks, drops undone
  ones and ignores a manual restock; the answer sends exactly the look, the production totals, the steps, the compact flag, the narrow
  flag and the orders (no clock and no workshop name).
- `TvBoardDataTest` (pills): a whole batch moved forward or back 90 seconds ago is `moved`; a split or a join target is not; a batch
  started 90 seconds ago and still In cutting is `started`; at 2 minutes 1 second both are null.
- `TvBoardAccessTest`: the active page sends `data_url` as a path, the dead page null; the data address is 200 for an active link, 404
  for an unknown, revoked, rotated or deleted-workshop one; no-store and no-referrer; the page's exact prop keys change.
- `TvLinkSecurityTest` and `WorkshopLeakScanTest`: the data address is now the second public route (the page is the only public HTML
  route); the no-write and dead checks extend to it.
- 1 query-budget test: the data address runs the same number of queries with 7 and with 40 batches.

> [!example]- Files (9)
> - `app/Services/Production/LiveBoard.php`
> - `app/Http/Controllers/TvBoardController.php`
> - `app/Http/Resources/TvBoardResource.php`
> - `routes/web.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Tv/TvBoardDataTest.php`
> - `tests/Feature/Tv/TvBoardAccessTest.php`
> - `tests/Feature/Tv/TvLinkSecurityTest.php`
> - `tests/Feature/Workshops/WorkshopLeakScanTest.php`

#### INV-40-c · The new and waiting orders and the shelf line
**Commit:** `feat(production): the live board's new and waiting orders (INV-40-c)`

**Tests**
- `TvBoardDataTest` (orders): New is the open orders with nothing delivered recorded in the last 48 hours by `created_at`, newest first;
  exactly 48 hours is new and one second older is waiting; the head counts every new order and sums their units; Waiting is the same
  before the window, oldest first by order date, with whole days; an order with any delivered unit is in neither list; a delivered or
  cancelled order is nowhere; a partially cancelled order with nothing delivered and units to deliver stays, and its cancelled units are
  not counted; the units are To deliver; a hand-set status changes nothing.
- Caps: 3 new cards and the rest in `more`; 3 waiting lines and the rest; 4 product lines and the rest in `more_products`.
- The shelf: covered is the sum of each colour and size's min(to deliver, the shelf now), so "all 3 units", "1 of 2 units" and "none"
  all come from the server; two orders read the same 3 shelf units; the city is her own, never the delivery city.
- The labels: ordered today or "28 Oct", recorded today, yesterday or a date, waiting days (0 means no part), just arrived inside
  2 minutes.
- The allow-list: no phone, note, price, delivery city or address, source, hand-set status, order id or client id in the answer.
- 1 query-budget test: the same number of queries with 3 and with 30 new and waiting orders.

> [!example]- Files (4)
> - `app/Services/Production/LiveBoard.php`
> - `app/Models/Order.php`
> - `app/Services/Orders/OrderBook.php`
> - `tests/Feature/Tv/TvBoardDataTest.php`

#### INV-40-d · The TV page, its look and its 15-second refresh
**Commit:** `feat(production): the live board page and its 15-second refresh (INV-40-d)`

**Tests**
- `tv/board.test`: the active state renders the board and passes the data address; the dead state keeps INV-27's notice; a 404 from
  the data address shows the dead notice and stops; the link's look applies on mount (Light, Dark and Follow's media query) and never
  writes the app appearance key; a look returned by a poll is applied.
- `live-board.test` (first paint): the header words and the TV's date and clock show at once, with static grey placeholders for the
  headline, the counter, the column heads and the first card of each column; no spinner and no animation.
- `live-board.test` (clock): with the TV's clock fixed at 30 Oct 2026 14:32 (`vi.setSystemTime`), the header reads the TV's own date and
  time — "Fri 30 Oct 2026" and "14:32" (30 Oct 2026 is a Friday) — and ticks to "14:33" after a minute; no header time comes from the
  answer.
- `live-board.test` (failure): a failed first fetch shows "Couldn't load the board." and the sentence; the next success shows the board.
  A later failure keeps every figure, turns the status line amber with "Last update 14:32" (the TV's time of the last successful
  answer) and shows the band once, with nothing dimmed; after 2 minutes the long band, measured on the TV's clock; the first success
  clears it. The band is an alert; the headline and the status line are polite live regions whose words do not change on a poll that
  changes nothing.
- `live-board.test` (refresh): one fetch on mount and one every 15 seconds; a failure does not stop the retries; the timer is cleared on
  unmount.

> [!example]- Files (8)
> - `resources/js/pages/tv/board.tsx`
> - `resources/js/hooks/use-tv-look.ts`
> - `resources/js/components/tv/live-board.tsx`
> - `resources/js/components/tv/board-header.tsx`
> - `resources/js/components/tv/board-format.ts`
> - `resources/js/test/fixtures/tv-board.ts`
> - `resources/js/pages/tv/board.test.tsx`
> - `resources/js/components/tv/live-board.test.tsx`

#### INV-40-e · The production zone: steps, batch cards and the pills
**Commit:** `feat(production): the live board's production steps and batch cards (INV-40-e)`

**Tests**
- `board-steps.test`: one column per step in path order (In cutting first, Put in stock never); each head with its units and batches;
  cards oldest first with number, since, product, **48 px photo** or initials, units, swatch and colour · size ("Indigo · M", "Indigo",
  "Indigo · size 38"); the normal card is `py-2` with an **8 px** card gap; a deleted product reads "(deleted)"; an empty step keeps its
  column with "Nothing in Pressing"; with no batch the zone reads "Nothing in production" and the sentence.
- `board-steps.test` (pills and limits): "Just moved" forward and back and "Just started" for a new batch In cutting, none for a split or a
  join; over 5 in any column switches every column to the compact card (no photo, the units never shortened). Normal caps: 3 at 1–3
  steps and 2 at 4 (the 3-step example is **1,047 px**; the 4-step two-card board is **963 px**); one left reads "and 1 more batch". Compact
  cap 3 at 1–4: 16 → 3 + "and 13 more batches"; 3 cards measure **889 px at 3 steps and 965 px at 4** with the delivered 104/142 px card;
  12 is impossible. At 5–7 every card is the narrow card at 20–24 px: 3-line **96 px at 5–6** (pill 108–118) and **130 px at 7**
  (pill 142, line 3 wraps; up to **162** when all three cards carry the pill); 3 cards + "and 13". At 5–7 the page trims to **24 px
  outer margins, 12 px header and 32 px grid top** (40/24/40 stays at 1–4): the 7-step normal is **941**, the In-cutting all-pill
  **1,005**, and the permanent busy guard (16 in the wrapped **Hand finishing** column, 120 units, 1/3 pills) is **995 / 1,059**
  (21 px spare). The guard is **no card >162, content ≤1080 and no sideways**; the busy guard is permanent. Five steps narrow the
  columns and drop the photo.
- `board-steps.test` (semantics): an h2 per step, a list per column and a list item per batch, with the batch's words.

> [!example]- Files (6)
> - `resources/js/components/tv/board-steps.tsx`
> - `resources/js/components/tv/board-batch-card.tsx`
> - `resources/js/components/tv/board-product-photo.tsx`
> - `resources/js/components/tv/board-format.ts`
> - `resources/js/components/tv/live-board.tsx`
> - `resources/js/components/tv/board-steps.test.tsx`

#### INV-40-f · The orders zone: new, waiting and the shelf
**Commit:** `feat(production): the live board's new and waiting orders zone (INV-40-f)`

**Tests**
- `board-orders.test`: the New head "1 in 48 h · 2 units"; the card's client · city · units; one line per product ("Denim Jacket ·
  Indigo S 1 · M 1", "Leather Tote · Camel 2" for One size); "Ordered 28 Oct · recorded today 14:31 · waiting 2 days", with no waiting
  part for an order dated today; "On the shelf: all 3 units", "1 of 2 units" and "none"; "Just arrived" inside 2 minutes; a deleted
  product.
- Caps and empty: 3 cards then "and 2 more new orders"; 3 waiting lines then "and 5 more waiting"; 4 products then "and 2 more
  products"; "New orders" "0 in 48 h · 0 units" "No new orders" and the sentence; "Waiting" "0 older orders" "No older order is
  waiting.".
- The card has no hand-set status, delivery city or address, Source, phone, price or note; an h2 for New orders and Waiting, a list and
  a list item per card and line.

> [!example]- Files (5)
> - `resources/js/components/tv/board-orders.tsx`
> - `resources/js/components/tv/board-order-card.tsx`
> - `resources/js/components/tv/board-format.ts`
> - `resources/js/components/tv/live-board.tsx`
> - `resources/js/components/tv/board-orders.test.tsx`

#### INV-40-g · Public security, the INV-27 tests and the TV browser path
**Commit:** `test(production): the live board's public security and browser path (INV-40-g)`

**Tests**
- `TvBoardSecurityTest`: only the page and its data address are public; every other page still redirects; the data address answers 404
  without data for unknown, revoked, rotated and deleted-workshop tokens and for a member of another workshop; a changed character is
  dead; no-store and no-referrer; 61 requests a minute answer 429; no writes on `tv/*`; stock, unit, batch, order, status and price rows
  unchanged after the reads; the answer has no phone, address, note, price, source, hand-set status, order id or client id.
- `TvLinkGoldenPathTest` (updated, not weakened): the active popup and the clean context assert the board (its headline, one h1, no app
  chrome, no controls, no PII); the dead, rotation, phone and header assertions stay.
- `TvBoardGoldenPathTest` (new): the server's data frozen on 30 Oct 2026 and the TV's clock fixed at 30 Oct 2026 14:32, at 1920×1080 in a
  clean context; the board reads the Progress example and the orders, with the header's date and clock the TV's ("Fri 30 Oct 2026 ·
  14:32"); every word is at least 20 px, with the headline 88, step names 36, product and client names 30, colour · size 26 and pills
  20; one h1 and an h2 per step, New orders and Waiting; no focusable element and Tab does nothing; no app chrome and no JavaScript
  errors. **Four states each assert `scrollHeight ≤ 1080` and no sideways scroll:** the 3-step example (3 cards, 48 px photo, `py-2`,
  8 px gap) fits **1,047 px**; the 4-step normal board (2 cards, "and 1 more batch") fits **963 px**; the 3–4-step compact board
  (3 cards + "and 13 more batches", 104/142 px) fits **889/965**; the 7-step narrow board (3 cards + "and 13 more batches", the
  just-moved / just-started 4th line at **130/142 px**, 7 cards total) fits **941 normal / 1,005 In-cutting all-pill**, and the busy
  wrapped-name column (16 in Hand finishing, 120 units, 1/3 pills) fits **995 / 1,059** (21 px spare) with the 5–7 trim **24/12/32**.
  The guard asserts **no card >162 and content ≤1080**; the busy all-pill content is 1,059, scrollHeight 1,080, no sideways. At
  1440×900 the same proportions; at 375 px one column. The 7-step `Inv27States` design board still draws the old 12-cap/big card and is
  **stale for the UX review** (the spec says so); the UX review uses the final A3 states, not that board.
- `docs/ARCHITECTURE.md`: the two public TV routes (tech-lead).

> [!example]- Files (5)
> - `tests/Feature/Tv/TvBoardSecurityTest.php`
> - `tests/Browser/TvBoardGoldenPathTest.php`
> - `tests/Browser/TvLinkGoldenPathTest.php`
> - `tests/Browser/Support/PublicTvPage.php`
> - `docs/ARCHITECTURE.md` (the two public TV routes and the restock column, by the tech-lead)

### Contract (frozen before dispatch)

**Routes**
- `GET tv/{token}` — INV-27's public page, unchanged except that the active page now sends `data_url`. No auth, `throttle:60,1`,
  `Cache-Control: no-store`, `Referrer-Policy: no-referrer`.
- `GET tv/{token}/data` — new, public, no auth, `throttle:60,1`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`; 200 with
  the board answer for an active link; 404 with no data for an unknown, revoked, rotated or deleted-workshop token (all the same
  answer). No other public route, and no write on `tv/*`.
- `data_url` is a path (`/tv/<token>/data`), null on the dead page. The page fetches it with `Accept: application/json` and
  `cache: no-store`.

**Page props** (`TvBoardPageProps`, `resources/js/types/domain.ts`)
```ts
export type TvBoardPageProps = {
    state: 'active' | 'dead';
    token: string | null;
    look: TvLook;
    data_url: string | null; // active only: the board's JSON address
};
```

**The board answer** (`TvBoardData`, the same file)
```ts
export type TvBoardData = {
    look: TvLook; // the link's look now; the page re-applies it on every answer
    production: {
        units: number; // 26
        batches: number; // 7
        products: number; // 2
        oldest_since: string | null; // 'YYYY-MM-DD', null with no batch
        put_in_stock_today: number; // 38
    };
    steps: {
        ref: 'cutting' | number; // the path step, a stable key
        name: string; // "In cutting"
        units: number; // 7
        batches: number; // 3: all of them, not only the cards sent
        more: number; // 0 at the cap: normal 3 at 1–3 steps and 2 at 4; compact 3 at 1–4; narrow 3 at 5–7
        cards: {
            number: string; // "B-0150"
            product: { name: string; deleted: boolean; photo_url: string | null };
            colour: { name: string; swatch: string };
            size: { label: string }; // "M", "38", "One size"
            one_size: boolean;
            units: number; // 4
            since_days: number; // 0 = today, 5 = "5 days"
            just: 'moved' | 'started' | null; // the 2-minute pill
        }[]; // oldest first; at most 3 (normal 1–3, compact, narrow) or 2 (normal 4); 5–7 card 3 lines at 96 px (5–6) or 130 px (7, line 3 wraps), 20–24 px, pill on a 4th line (108–118 at 5–6, 142 at 7, up to 162 all-pill)
    }[]; // the whole path, empty steps included, In cutting first
    compact: boolean; // any step holds more than 5 batches: compact cards everywhere, 3 cards a column (1–4 steps)
    narrow: boolean; // 5 to 7 steps: at most 3 cards; 5–6 3-line 96 px (pill 108–118), 7 130 px (pill 142, up to 162 all-pill, line 3 wraps), 20–24 px, no photo
    orders: {
        new: {
            count: number; // every order in the window
            units: number; // every unit still to deliver in it
            cards: {
                client: string;
                city: string | null; // her own city, never the delivery city
                units: number;
                products: {
                    name: string;
                    deleted: boolean;
                    one_size: boolean;
                    colours: { name: string; units: number; sizes: { label: string; units: number }[] }[];
                }[]; // at most 4, in the order entered; sizes is [] for One size
                more_products: number;
                ordered_label: string; // "28 Oct" or "today"
                recorded_label: string; // "today 14:31", "yesterday 14:31", "28 Oct 14:31"
                waiting_days: number; // 0 = no waiting part
                just_arrived: boolean; // recorded less than 2 minutes ago
                shelf: { covered: number; ordered: number }; // "all 3", "1 of 2", "none"
            }[]; // at most 3, newest first
            more: number;
        };
        waiting: {
            count: number; // every older order
            lines: { client: string; city: string | null; units: number; waiting_days: number }[]; // at most 3, oldest first
            more: number;
        };
    };
};
```

**No clock in the answer.** The page reads the TV's own `Date` for the header's date and clock and for the connection band's last-success
time. The answer carries no clock of the board's now; the order labels (`Ordered 28 Oct`, `recorded today 14:31`) are the recorded facts,
not the clock.

**Database**
- `product_restocks.production_batch_move_id`: nullable FK → `production_batch_moves` with `restrictOnDelete`, indexed; set only by
  `PutBatchInStock`, after its `Stock` move, in the same transaction. A manual restock leaves it null. No other schema change and no new
  orders index.

**Deliberately absent** (the page cannot render them because they are never sent): the workshop name; the server's clock for the header
(the TV's date and time); the hand-set Order status; the order's delivery City and Address; Source; phone; total price; note; order id,
client id, batch id, product id, colour id, size id; unit codes; any per-unit card.

**Errors**
- The data address: 404 with no board data for every dead token; 429 after 60 a minute; anything else is a failure. The page treats a
  404 as INV-27's dead notice and any other failure as connection lost (or the first-load failure when no answer ever came).
- The page address: INV-27's dead notice, a 200.

### Decisions
- **The daily counter needs an origin on the restock, not a text match.** A restock's reference and note are free text (a manual restock
  can say "From production"), and a batch move has no link back to the restock its undo flags. The new nullable
  `production_batch_move_id` names the exact `Stock` move: production only, and the restock's `undone_at` still decides. Rejected:
  counting moves (an undo cannot be matched) and matching the note (a manual restock can carry it). ADR-0022 gets one line.
- **Put in stock today counts every production Put in stock, from Progress and from Scan** (the same action and the same shelf), and
  never a manual restock. The move keeps `scanned`, so narrowing it to the Progress button is one filter and no migration.
- **The day boundaries are Invory's day (product-owner, 2026-12-07).** There is no workshop timezone column; every day figure
  (restocked_on, phase_since, scans today) uses `today()` in `config('app.timezone')`. The board's `today`, `yesterday` and **Put in
  stock today** follow it; the 48-hour window is a rolling 48 hours. The clock itself is the TV's (next bullet); a per-workshop timezone
  is a separate card.
- **The clock is the TV's, and the answer carries no clock of the board's now.** The page formats the date and the time from its own
  `Date` and ticks every minute; the last-success time in the connection band is the TV's time of its last successful answer. The answer
  has no clock field and no server clock; the order labels (`recorded today 14:31`) are the recorded facts. The card words `today`,
  `yesterday`, `Ordered today` and `recorded today` stay Invory's day (the product-owner's decision); the board never combines them with
  the TV's date in one sentence.
- **One public JSON address, fetched after the page.** The INV-27 shell does not grow board props; the page fetches the whole board on
  mount and every 15 seconds. Rejected: Inertia partial reloads (a session-shaped protocol on a public page) and board props in the shell
  (the loading state would not exist and the page HTML would carry client names).
- **The look travels in every answer.** The link's look can change while the TV is open; the page applies the look of each successful
  answer. The first paint and the dead notice use the page prop.
- **New and Waiting are automatic and exclusive.** Both are the open orders with nothing delivered (automatic Not started): New recorded
  in the last 48 hours by `created_at`, Waiting the same before it. An order with any delivered unit is being served and is in neither; a
  delivered or cancelled order is nowhere. The hand-set status is never read.
- **Every figure, cap and pill is the server's.** The server sends the totals, the units, the `more` counts, the shelf figures,
  `since_days`, `waiting_days` and the labels; the page only formats words and joins them. No sum, no float and no `BigDecimal` in TS:
  there is no money on this board, only whole-unit counts, and nothing here reads `App\Domain\Costing`.
- **The board uses the app's tokens, not new colours.** The design spec's ratios are the existing light and dark token pairs (`--info`,
  `--warning`, `--success`, `--danger`, `--muted-foreground`), so both looks keep their AA contrast; the only colour on the board is the
  swatch, always beside its name.
- **"Just moved" is a whole batch changing step.** From the batch's latest start/forward/back move: a forward or back with
  `outcome = moved` inside 2 minutes, and `kind = start` still In cutting for "Just started". A split-off batch and a join target carry
  no pill, matching the card's "not a unit that joined a batch".
- **The public payload is an allow-list.** The Resource names every field; a contract test asserts the absence of the forbidden ones. The
  page is outside auth and writes nothing.
- **No server cache.** One TV per workshop asks 4 times a minute; the answer is a handful of queries and a cache would make the
  15-second update stale. Revisit with more TVs.
- **No new orders index.** The board reads a workshop's open orders by `created_at` for New and by `ordered_on` for Waiting; the table
  is small, Waiting uses the existing `(workshop_id, ordered_on, id)` index and New scans a workshop's recent orders. The query-budget
  test keeps it honest; an index is a later, measured decision.
- **No animation.** The card's 300 ms fade is optional; the board skips it, so reduced motion needs no branch.
- **Size M confirmed; the board half is the larger half.** Seven small commits, one concern each; the backend's a–c and the frontend's
  d–f only meet through `domain.ts` after b.
- **INV-27 is reused, with one small refactor.** The look effect moves to `useTvLook`; the page keeps the dead notice and passes
  `data_url`; the link, the dialog, the token resolution and the dead copy do not change.

### Order
Wave 1 (backend): a → b. Wave 2: c (backend) and d (frontend, once b's `domain.ts` types are in) run in parallel on disjoint files;
e and f follow d. Wave 3: g once the board renders. b needs a's column; c extends b's service; f needs c's data, whose shape b already
froze; the browser path needs the whole board. Parity after a and at the end; the browser suite at g.

### Risks
- **The public data address is a second unauthenticated surface.** Same token-hash resolution and one indistinguishable 404,
  `no-store`/`no-referrer`, the 60-a-minute throttle, an allow-list with no ids and a test for every forbidden field; the link can still
  be switched off. The human accepted client names and cities on the TV; the dialog warns before the link exists.
- **Invory's day and the TV's clock.** The day words (`today`, `yesterday`, **Put in stock today**, `recorded today`) are
  `config('app.timezone')` (UTC today), as restocks and scans are; the header's date and clock are the TV's own. On a TV in another
  timezone, around midnight, the two can show different dates; the board never puts them in one sentence. At the day's edge a Tunisian
  workshop can see the wrong day's units; a per-workshop timezone is a separate card, not a hidden change here.
- **"Nothing delivered" is read from the lines, never the hand-set status.** The `notStarted` scope uses the line counts; a test sets a
  hand-set status on an order that must still appear (and one that must not). A status-only shortcut would pass the example and fail the
  rule.
- **The 48-hour window is by `created_at`, not `ordered_on`.** A test at exactly 48 hours and one second older, and an order recorded
  today for a date two days back, pin the rolling window; the order date is only displayed and counted for waiting days.
- **The restock marker touches the production write path.** The column is nullable and set only by Put in stock in the same transaction,
  after its `Stock` move; a manual restock stays null; the F-60 rollback order is updated; the migration and the queries run on
  PostgreSQL. A second save on a restock that is never edited by a person is deliberate and recorded in ADR-0022.
- **INV-27's browser test asserts an empty shell by design.** The update keeps the dead notice, rotation, phone and header checks and
  adds the board's content, one h1, no controls and no app chrome; it must not become a text-only check that would also pass on an empty
  page. The new board test is the real 1920/1440/375 path.
- **The board must be readable from 6 m and still fit.** The type scale is exact at 1920 and proportional at 1440 with a floor at the
  phone; the browser test reads the computed sizes and the "all words at least 20 px" rule. The caps bound the content; the orders-zone
  worst case is 3 cards of 4 products and 3 waiting lines, and the production-zone worst case is the 7 steps × 16 batches, 3 cards +
  "and 13 more batches" in the wrapped-name column (1,059 px). The browser check covers no sideways scroll and no unintended vertical
  scroll; the design review covers the height.
- **The card heights and caps are measured (2026-12-08).** The final normal card is **48 px photo**, `py-2`, an **8 px** card gap; the
  40 px margins stay. The real-DOM table:

  | State | Before | Final |
  | --- | --- | --- |
  | 3-step example, 3 cards | 1,080 (64 px photo) | **1,047** (48 px, `py-2`, 8 px gap) |
  | 4-step normal, 3 cards | 1,155 | **2 cards, 963** |
  | 3–4 compact, 16 batches | 1,941 / 2,359 (12-cap) | **3 cards, 889 / 965** |
  | 5–7 narrow, 16 batches | — | **3 + "and 13"; 96/108–118 at 5–6, 130/142 at 7, up to 162 all-pill; 5–7 trim 24/12/32; 941/1,005 In cutting, 995/1,059 busy; no card >162** |

  The 4-step 3-card shorter card is 1,075 and the all-long-name worst 1,152, so 4 steps shows 2; the 3-step example 1,047 and the
  4-step two-card board 963 have room. The 1–4 layout keeps the 40/24/40 page edges.
- **The compact cap is 3 at 1–4; 12 is impossible.** The delivered compact card is 104 px at 411 px and 142 px at 302 px; 12 cards
  measured 1,941/2,359 and even 4 cards are 1,128 at 4 steps; 3 cards are **889/965**. The 56 px one-line card was a design target
  and is not used.
- **The narrow card is A3: 3 cards; 96/108–118 at 5–6, 130/142 at 7 (line 3 wraps), up to 162 all-pill; 16 → 3 + "and 13".** At 5–6,
  3 × 96 + 2 × 8 = 304 px; with one 4-line pill 326 px; plus 576 px of chrome, is 880–902 px. At 7 the **5–7 trim (24 px outer margins,
  12 px header, 32 px grid top; 40/24/40 at 1–4)** takes the In-cutting normal to **941**, the In-cutting all-pill to **1,005**, and the
  permanent busy wrapped-name guard (16 in Hand finishing, 120 units, 1/3 pills) to **995 / 1,059** (21 px spare). The 120-unit card is
  **162 px**; the guard is **no card >162, content ≤1080, no sideways**. The 7-step g state is 3 + "and 13" (7 cards total), with one
  just-moved / just-started card on the 4th line.
- **The height guards are permanent.** The example (**1,047**), the 4-step two-card (**963**), the 3–4 compact (**889/965**) and the
  5–7 narrow (**941 normal / 1,005 In-cutting all-pill / 995 busy normal / 1,059 busy all-pill**, no card >162, content ≤1,080) each
  assert `scrollHeight ≤ 1080`, and all assert no sideways scroll; the busy wrapped-name guard is permanent. The 7-step `Inv27States`
  design board still draws the old 12-cap/big card and is **stale for the UX review**; the review uses the final A3 states, not that
  board.
- **The 15-second poll and the TV's tab.** A visible TV polls 4 times a minute, well under the 60-a-minute limiter; a sleeping tab can
  drift, but a TV stays on the board. The request has a 12-second timeout so a hung request is a failure before the next tick, and the
  retry never stops.
- **"Put in stock today" includes a Scan's Put in stock.** It is the same production action and the same shelf; the restock's move and
  the move's `scanned` flag leave the "Progress button only" answer a one-filter change. The manual restock is excluded by the marker,
  not by a note.
- **No cache and no new orders index.** One TV asks 4 times a minute for a handful of queries; the query-budget test keeps it constant
  with the rows. A cache would make the 15-second board stale; Waiting uses the existing orders date index and New scans a workshop's
  recent orders. Revisit if several TVs or a large order book arrive.
