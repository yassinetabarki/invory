---
id: INV-42
title: Start production from an order when the shelf is short
type: feature
phase: Colour × size variants
priority: Should
size: L
status: Planned
created: 2026-12-09
tags:
  - story
  - orders
  - production
---

# INV-42 · Start production from an order when the shelf is short

> [!abstract] Description
> As a **workshop owner**, I want **to start what an order is short of from the order's product card — a batch pre-filled with the
> shortfall, or one piece followed through the phases**, so that **I don't retype production and I can make a single garment for a
> client without starting a whole batch**.
> New: the split control and its caption on each order product card, the order-flow **Start batch** window, the **Start one product**
> window, and the piece's rows and actions on Progress and the Live production board.
> Both are shortcuts only: nothing is tied to the order, no stock is reserved, and nothing is delivered automatically; the order is
> still served from the shelf by **Mark delivered**. The screens are in the approved
> [INV-42 UI card](INV-42-start-production-from-an-order-ui.md) and the
> [design record](../design/specs/INV-42-start-production-from-an-order.md).
> One card, size L, kept whole by the human's choice on 2026-12-09; the tech-lead may slice the build into steps. It doesn't change the
> Orders list, the batch numbering, the materials formulas, or any product or order rule.

> [!info] How it works today
> The order page shows each product's card with its table **Colour · size · To deliver · Delivered · Cancelled · Total · On the shelf
> now**, then **Mark delivered**, **Cancel units** and **⋯**. **Mark delivered** is the main button when the shelf covers something;
> with nothing on the shelf it is outline and greyed with "Nothing on the shelf covers this order yet. Units arrive from Progress or a
> restock." No order screen leads to Progress.
> **Start batch** opens only from Progress (the page header and each product card); its window has a searchable **Product** and an empty
> grid. A batch is numbered **B-0146**, carries a work ticket and moves through the phases; a unit inside a batch may have its own code
> (**B-0147-03**). There is no production record smaller than a batch.
> Example: Boutique Lina, 15 Oct 2026, Denim Jacket 50 (Indigo S 10 · M 20 · L 15 · XL 5), shelf Indigo S 2 · M 5 · L 3 · XL 1 — 39
> units missing.

## Acceptance criteria

- [ ] **AC-1 · The action appears only where the shelf is short.** Given Boutique Lina's order of 15 Oct 2026 (Denim Jacket 50:
  Indigo S 10 · M 20 · L 15 · XL 5 to deliver, shelf 2 · 5 · 3 · 1), when the order page opens, then the Denim Jacket card shows the
  split control after **Mark delivered**, before **Cancel units** and **⋯**, with the caption **The shelf is short by 39 units.**
  (8 + 15 + 12 + 4), the main **Start batch** and the chevron **More ways to start production for Denim Jacket**. When **Mark
  delivered** can take some units off the shelf it stays the primary button and **Start batch** is outline; when nothing on the shelf
  covers the line, **Start batch** is primary, both segments. Mark delivered's words, rule and reason do not change.
  A line whose every colour · size is covered, a line with nothing to deliver, a fully delivered line, a fully cancelled line, a
  deleted product and a line recorded before sizes show no control and no caption. It hides rather than disables. A product with no
  composition still shows it. The Orders list, the grid, the client page and the order header do not change. While a batch or a piece
  exists, the card shows no badge, no "in production" count and no link; the control and the caption disappear when nothing is short any
  more.
- [ ] **AC-2 · Start batch opens pre-filled, with the product fixed.** Pressing **Start batch** opens the existing **Start batch**
  window: the read-only line **Product** · Denim Jacket, PRD-JKT-001, **Can produce now 112**, the muted line **Filled with the units the
  shelf can't cover. Change them before you start.**, and Indigo **S 8 · M 15 · L 12 · XL 4** with shelf 2 · 5 · 3 · 1, every field
  editable. The searchable **Product** picker stays on Progress. It reads **Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo
  L 12, Indigo XL 4)** and **Materials for 39 units**: 77.22 m Denim 12oz Indigo, 312 pc Metal shank button 17mm, 4,914 m Polyester
  thread, 39 pc Woven brand label. **Start batch** makes four batches, takes those materials out of stock, moves **Can produce now**
  from 112 to 73, and leaves the shelf unchanged. The **Also print a QR code for each unit** tick stays as today and is off every time.
  The end screen reads "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · the tickets line, then
  **The order is served from the shelf: put the batch in stock, then mark the units delivered.**, **See them on Progress** (one batch:
  **See it on Progress**) and **Done**. There is no toast and no automatic navigation, and the order card does not change while the
  batch exists.
  If nothing is short any more or the order changed, the window reads **Nothing to start** · "The shelf covers these units now, or the
  order changed. Close and check the order." · **Close**. The existing refusals keep their words: "Enter at least one unit to start." ·
  "You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer." · "The colours or sizes of
  Denim Jacket have changed. Enter the units again." · "Couldn't start the batch. Try again."
- [ ] **AC-3 · One product starts one piece, or refuses.** Choosing **One product (1 piece)** in the split menu opens **Start one
  product · Denim Jacket**, "One piece, followed on its own from In cutting to your finished stock. Materials are taken out of stock
  now." **Colour and size** lists **every** short row of the line, in its colour then size order, the first selected. With S and XL
  already covered, Boutique Lina's window lists **Indigo M · 15 short**, **Indigo L · 12 short** and opens on Indigo M. Indigo M shows
  **Materials for 1 unit**: 1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread, 1 pc Woven brand
  label. **Start one product** ends on **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." · **The
  order is served from the shelf: put it in stock, then mark the unit delivered.** · **See it on Progress** · **Done**; the order card
  does not change. A product with no composition reads "This product has no composition: no material is taken out of stock."
  When material is short, the window reads **You can't start it now: Metal shank button 17mm runs short. Restock it first.**, every
  short row shows **Short by**, and **Start one product** is disabled with that sentence; nothing starts. If nothing is short any more
  or the order changed, **Nothing to make** · "The shelf covers this unit now, or the order changed. Close and check the order." ·
  **Close**; if the line is gone on submit, "This product is no longer on the order. Close and check the order."; any other failure,
  "Couldn't start it. Try again." The piece has no batch number, no ticket, no unit label, no QR code and no Scan lookup; it is created
  only from this order card, and Progress's Start batch never creates one.
- [ ] **AC-4 · The piece is followed on Progress, not as a batch.** P-0007 appears in its phase with the badge **Piece**, mixed with
  the batches; the column head is **Batch · piece** and the heading adds "· 1 piece": **16 units · 3 batches · 1 piece · 2 products ·
  oldest since 26 Oct 2026**. It never joins a batch and can sit beside B-0149 (6 units). Its move window has no quantity field: **Move
  to Finishing · Denim Jacket**, "P-0007 · Indigo M · in Sewing: 1 unit", **Cancel** · **Move 1 unit**; the toast **P-0007 moved to
  Finishing.**; back reads **Move back to In cutting** and **Move 1 unit**. **Put in stock** reads **Put in stock · Denim Jacket**,
  "P-0007 · Indigo M · in Finishing: 1 unit", "Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From
  production".", **Cancel** · **Put 1 unit in stock**; the toast **P-0007 put in stock.** with **See the restock**; the restock's
  Reference is **P-0007**, its Note **From production**. Undoing that restock takes the 1 unit off the shelf; P-0007 stays out of
  Progress and its materials stay used — the piece does not come back. While In cutting, its ⋯ menu holds **Undo one product**:
  **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim 12oz Indigo,
  8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**; toast **P-0007
  undone. Materials returned to stock.** Once it left In cutting: "P-0007 has moved on since you opened this page, so it can't be
  undone. Move it back to In cutting first." A piece whose product was deleted before **Put in stock** follows the batch rule:
  **Put in stock** is disabled with "Denim Jacket was deleted, so it can't be put in stock. Move the piece back to In cutting and undo
  it to return its materials."; **Undo** returns the 1 unit's materials, and no unit of a deleted product reaches the shelf. The
  all-phases view counts its unit and the product line reads "22 units in 6 batches · 1 piece" (or "1 unit · 1 piece" alone); the
  Live production board shows a card with P-0007, 1 unit, Indigo · M, **Just started** for 2 minutes, and the column adds "· 1
  piece"; the overflow line reads "and N more" when pieces are present. A piece has no Print ticket and no Print unit codes.
- [ ] **AC-5 · The stock and the order after production.** Starting the batch takes its 39 units' materials out of stock (77.22 m,
  312 pc, 4,914 m, 39 pc) and starting P-0007 takes 1.98 m, 8 pc, 126 m and 1 pc; neither start changes the shelf. Putting P-0007 in
  stock adds exactly 1 unit to Indigo M (5 → 6), writes a restock with Reference **P-0007** and Note **From production**, and the
  order's caption becomes **The shelf is short by 38 units.**; **Mark delivered** can then take the 6 units. Nothing is reserved,
  linked or delivered automatically: the order card shows no production figure, badge or link while the batch or piece exists, and the
  order is still served from the shelf. Once the shelf covers every unit, the caption and the control disappear.
- [ ] **AC-6 · States, phone, keyboard and dark mode.** The order card's loading shows the tracker skeleton and its error reads
  "Couldn't load the tracker of this order." · **Try again**; the batch and one-product windows show their opening, saving and failed
  states, and the material refusal is the disabled button's description. At 375 px the card's buttons stack full width — **Mark
  delivered**, the **Start batch** split (main fills the row, chevron 44 × 44), **Cancel units**, **More** — each 44 px high, the
  caption under the split at two lines most; the split menu's items are 48 px; **Start batch** and **Start one product** are full
  screen with the main button at the bottom and the compact materials table (Material · Taken · After, with **Short by**); the Progress
  row shows P-0007, the **Piece** badge, Indigo · M, 1 unit in bold, since, **Move to Finishing** and **More** at 44 px; at 320 px
  nothing scrolls sideways and the caption never cuts a number. Dark mode keeps the primary pair, outline border, caption, **Piece**
  badge and focus ring at 4.5:1 / 3:1. Focus order: Tab goes **Mark delivered** → **Start batch** → the chevron → **Cancel units** →
  **⋯**; Enter, Space or ArrowDown opens the menu, Up/Down move, Enter chooses, Esc closes and returns focus to the chevron; both
  windows trap focus, Esc closes them, and focus returns to the split's main segment. A 60-character product name wraps in the window
  titles and the control's accessible names; a 24-character phase name wraps in **Move to …**; 7-digit counts fit.

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 14 commits
> Tech-lead · 2026-12-09 · approved by the human 2026-12-09
> Why complex: a new production record with its own number series and its own one-unit materials take, undo and restock, a new
> order-page contract, and pieces counted apart on Progress and the TV board. One card, kept whole by the human (2026-12-09); the
> build is sliced into one-commit steps below.

### In short
A piece is one garment of a product, in one colour and size, started from an order's product card when the shelf can't cover that
line. Behind the screen it is a production record like a batch — it takes one unit's materials at the start, moves through the same
phases, and Put in stock writes the same restock — but it has its own number (P-0007), no ticket, no unit code and no scan, and
Progress and the TV board count it as a piece, not a batch. The order card gains a split control and a caption the server writes;
**Start batch** opens the existing window with the product fixed and the shortfall already typed, and the chevron opens **Start one
product**, which takes one unit's materials for the chosen short colour and size. Nothing is tied to the order and nothing is
reserved: the order is still served from the shelf by **Mark delivered**.

### Steps

| Step         | What it does                                      | Proves      | Lane         | Who               | Size       |
| ------------ | ------------------------------------------------- | ----------- | ------------ | ----------------- | ---------- |
| **INV-42-a** | A piece record, its P-number series and its label | AC-3, AC-4  | CRITICAL     | Backend           | ~200 lines |
| **INV-42-b** | Start one product takes one unit's materials      | AC-3, AC-5  | CRITICAL     | Backend           | ~320 lines |
| **INV-42-c** | A piece moves, is put in stock and is undone      | AC-4, AC-5  | CRITICAL     | Backend           | ~250 lines |
| **INV-42-d** | A piece gets no ticket, code, scan or join        | AC-4        | CRITICAL     | Backend           | ~180 lines |
| **INV-42-e** | Progress counts pieces apart from batches         | AC-4        | CRITICAL     | Backend           | ~240 lines |
| **INV-42-f** | The live board counts and shows pieces            | AC-4        | CRITICAL     | Backend           | ~200 lines |
| **INV-42-g** | The order card's shortfall and the batch pre-fill | AC-1, AC-2  | CRITICAL     | Backend           | ~260 lines |
| **INV-42-h** | One product's short rows and its start            | AC-3, AC-5  | CRITICAL     | Backend           | ~280 lines |
| **INV-42-i** | The split control and the caption                 | AC-1, AC-6  | CRITICAL     | Frontend          | ~300 lines |
| **INV-42-j** | Start batch from the order, pre-filled            | AC-2, AC-6  | CRITICAL     | Frontend          | ~240 lines |
| **INV-42-k** | Start one product from the order                  | AC-3, AC-6  | CRITICAL     | Frontend          | ~270 lines |
| **INV-42-l** | A piece on Progress: its row, moves and undo      | AC-4, AC-6  | CRITICAL     | Frontend          | ~300 lines |
| **INV-42-m** | A piece on the live board                         | AC-4        | NON-CRITICAL | Frontend          | ~180 lines |
| **INV-42-n** | The browser golden path and the docs              | AC-1 … AC-6 | NON-CRITICAL | Backend + browser | ~200 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. Steps a and the last
delivery also run `composer test:pgsql`; step n runs the browser suite (`composer test:browser`). A step that changes `domain.ts`
changes the Resources and the types in the same commit and updates the frontend fixtures that read them; no contract is split.

#### INV-42-a · A piece record, its number series and its label
**Commit:** `feat(production): a piece is a production record with its own P-number series (INV-42-a)`

**Tests**
- 1 schema dataset (SQLite and PostgreSQL): `kind` exists and defaults to `batch`; a B number and a P number coexist; a second P number
  is refused; a piece's `ticket_code` stays null; `last_piece_number` starts at 0; the CHECKs; the migration rolls back and up.
- 1 label dataset: P-0007 and P-10000; a batch keeps B-0147 and its ticket code; `isPiece()`.

> [!example]- Files (8)
> - `app/Enums/ProductionItemKind.php` (new)
> - `app/Models/ProductionBatch.php`
> - `app/Models/ProductionCounter.php`
> - `database/migrations/2026_12_09_100000_add_pieces_to_production_batches.php` (new; re-check the date before the brief)
> - `database/factories/ProductionBatchFactory.php`
> - `docs/adr/0034-production-pieces.md` (new, tech-lead)
> - `tests/Feature/Production/ProductionPiecesSchemaTest.php` (new)
> - `tests/Feature/Production/ProductionPieceTest.php` (new)

#### INV-42-b · Start one product takes one unit's materials
**Commit:** `feat(production): start one product takes one unit's materials (INV-42-b)`

**Tests**
- 1 action dataset (golden, refusals and rollback): Indigo M, 1 unit → P-0007, one cut with one Indigo M row and the per-unit amounts
  (1.98 m, 8 pc, 126 m, 1 pc), four `cutting` movements, the stock 248.02 m / 892 pc / 19,874 m / 399 pc, the shelf unchanged. The shelf
  covers it now, a pair not on the line, a short stock ("You can't start it now: Metal shank button 17mm runs short. Restock it
  first."), a deleted product, no composition, a per-colour stock named with its colour; nothing written on a refusal; a failing write
  rolls back.
- 1 regression: Start batch's 16-unit example, its unit-labels tick and its 200 limit, unchanged after the shared writer.

> [!example]- Files (6)
> - `app/Actions/Production/StartProduction.php` (new: the shared cut, take and start-row writer)
> - `app/Actions/Production/StartBatch.php`
> - `app/Actions/Production/StartPiece.php` (new)
> - `app/Services/Production/ProductionMessages.php`
> - `tests/Feature/Production/StartPieceTest.php` (new)
> - `tests/Feature/Production/StartBatchTest.php`

#### INV-42-c · A piece moves, is put in stock and is undone
**Commit:** `feat(production): a piece moves, goes in stock and is undone by its number (INV-42-c)`

**Tests**
- `MoveBatchTest`: a piece moves whole and keeps P-0007; the toast "P-0007 moved to Finishing."; 2 units refused; it never joins.
- `PutBatchInStockTest`: Indigo M 5 → 6; the restock's Reference **P-0007**, Note **From production** and Stock move; the toast
  "P-0007 put in stock."; a deleted product's sentence says piece; undoing that restock takes the unit off the shelf and the piece
  stays in stock.
- `UndoBatchTest`: exactly the taken amounts back; the toast "P-0007 undone. Materials returned to stock."; the moved-on sentence.

> [!example]- Files (7)
> - `app/Actions/Production/MoveBatch.php`
> - `app/Actions/Production/PutBatchInStock.php`
> - `app/Actions/Production/UndoBatch.php`
> - `app/Services/Production/ProductionMessages.php`
> - `tests/Feature/Production/MoveBatchTest.php`
> - `tests/Feature/Production/PutBatchInStockTest.php`
> - `tests/Feature/Production/UndoBatchTest.php`

#### INV-42-d · A piece gets no ticket, code, scan or join
**Commit:** `feat(production): a piece has no ticket, code, scan or join (INV-42-d)`

**Tests**
- `ScanTest`: a batch 7 and a piece 7 in one workshop — scanning "0007" finds the batch only, and a piece has no ticket code to scan.
- `WorkTicketsTest` and `MakeUnitCodesTest`: a piece id answers 404 on the ticket and the unit-code routes; nothing is printed or made.
- `JoinMovesTest`: a batch moved beside a piece does not join it; a piece beside a batch stays itself.
- `ProductionLocksTest`: a piece in production locks its colour and size with the existing sentences.

> [!example]- Files (8)
> - `app/Services/Production/ScanLookup.php`
> - `app/Http/Controllers/ProductionTicketController.php`
> - `app/Http/Controllers/ProductionUnitCodeController.php`
> - `tests/Feature/Production/ScanTest.php`
> - `tests/Feature/Production/WorkTicketsTest.php`
> - `tests/Feature/Production/MakeUnitCodesTest.php`
> - `tests/Feature/Production/JoinMovesTest.php`
> - `tests/Feature/Production/ProductionLocksTest.php`

#### INV-42-e · Progress counts pieces apart from batches
**Commit:** `feat(production): Progress counts pieces apart from batches (INV-42-e)`

**Tests**
- `ProgressPageTest`: the phase row P-0007 [Piece], 1 unit, with no split, start line, unit codes or joins; the heading "16 units ·
  3 batches · 1 piece · 2 products · oldest since …"; the column head "Batch · piece"; the product card "22 units in 6 batches · 1
  piece" and "1 unit · 1 piece"; a phase holding only a piece reads "1 unit · 1 piece · 1 product · oldest since …"; 25 a page, mixed
  by since then id; a piece In cutting counts.
- 1 contract test on the new props.

> [!example]- Files (6)
> - `app/Services/Production/ProgressBook.php`
> - `app/Http/Resources/ProgressBatchResource.php`
> - `app/Http/Resources/ProgressProductCardResource.php`
> - `app/Http/Controllers/ProgressController.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Production/ProgressPageTest.php`

#### INV-42-f · The live board counts and shows pieces
**Commit:** `feat(production): the live board counts and shows pieces (INV-42-f)`

**Tests**
- `TvBoardDataTest`: "26 units · 7 batches · 1 piece · 2 products"; a step "3 batches · 1 piece"; the card P-0007, 1 unit,
  `piece: true`, "Just started" inside 2 minutes; a piece-only board reads "1 piece · 1 product · oldest since …" and is not empty;
  the caps and `compact` count records; `more` counts what is left out; the query budget is the same with 40 records.

> [!example]- Files (4)
> - `app/Services/Production/LiveBoard.php`
> - `app/Http/Resources/TvBoardResource.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Tv/TvBoardDataTest.php`

#### INV-42-g · The order card's shortfall and the batch pre-fill
**Commit:** `feat(orders): the order card's shortfall and the start batch fill (INV-42-g)`

**Tests**
- `OrderTrackerTest`: Boutique Lina's rows 8 / 15 / 12 / 4, `short_total` 39, `can_start` true; every row covered, a fully delivered
  line, a fully cancelled line, a line recorded before sizes and a deleted product → false; a One size line.
- `OrderProductionTest` (fill): the grid 8 / 15 / 12 / 4, total 39, the product fixed, **Can produce now 112**, the shelf 2 / 5 / 3 / 1,
  startable; read fresh after a delivery, a cancel or a restock; nothing short → not startable; another workshop's order or another
  order's line is a 404; a guest is redirected.
- 1 contract test on the fill's shape.

> [!example]- Files (8)
> - `app/Services/Orders/OrderShortfall.php` (new: the one shortfall rule the tracker and the windows read)
> - `app/Services/Orders/OrderTracker.php`
> - `app/Http/Controllers/OrderProductionController.php` (new)
> - `app/Http/Resources/OrderProductionFillResource.php` (new)
> - `routes/web.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrderTrackerTest.php`
> - `tests/Feature/Orders/OrderProductionTest.php` (new)

#### INV-42-h · One product's short rows and its start
**Commit:** `feat(orders): start one product from a short line (INV-42-h)`

**Tests**
- `OrderProductionTest` (options): only the line's short rows, "Indigo M · 15 short", the first selected, the pair asked, a One size
  "Camel · 8 short", nothing short → not startable; the 1-unit materials (1.98 m, 8 pc, 126 m, 1 pc), no composition, a per-colour
  stock, and the piece's own short sentence.
- `OrderProductionTest` (start): the `piece_started` flash (P-0007, one unit, "Indigo M"); the line re-read on submit — covered → "The
  shelf covers this unit now, or the order changed. Close and check the order."; short stock → "You can't start it now: …"; a deleted
  product; nothing written on a refusal; a line gone is a 404; a guest is redirected.
- 1 contract test on the flash.

> [!example]- Files (7)
> - `app/Http/Controllers/OrderPieceController.php` (new)
> - `app/Http/Resources/OrderPieceOptionsResource.php` (new)
> - `app/Http/Requests/Orders/StartPieceRequest.php` (new)
> - `app/Http/Requests/Orders/PieceOptionsRequest.php` (new)
> - `routes/web.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrderProductionTest.php`

#### INV-42-i · The split control and the caption
**Commit:** `feat(orders): the start production split control (INV-42-i)`

**Tests**
- `order-product-card.test`: the control shows only when `can_start`; the caption "The shelf is short by 39 units." and "1 unit",
  linked to both segments; the group's and the chevron's names; the menu's two items; Esc returns to the chevron, ArrowDown opens; the
  primary rule (Mark delivered primary with **Start batch** outline, or **Start batch** primary on both segments when nothing on the
  shelf covers the line); the tab order; the phone (main segment fills the row, 44 × 44 chevron, the caption wraps); a 60-character
  product name wraps in the window titles and the control's two names carry it in full — the caption never names it; the dark tokens.
- `orders/show.test`: the page opens both windows and remembers the split's main segment for focus.
- `order-tracker.test`: the new tracker fixtures read.

> [!example]- Files (7)
> - `resources/js/components/orders/order-production-control.tsx` (new)
> - `resources/js/components/orders/order-product-card.tsx`
> - `resources/js/pages/orders/show.tsx`
> - `resources/js/test/fixtures.ts`
> - `resources/js/components/orders/order-product-card.test.tsx` (new)
> - `resources/js/components/orders/order-tracker.test.tsx`
> - `resources/js/pages/orders/show.test.tsx`

#### INV-42-j · Start batch from the order, pre-filled
**Commit:** `feat(orders): start batch from the order, pre-filled (INV-42-j)`

**Tests**
- `start-batch-dialog.test` (order mode): the frame and description at once, the fixed product line (name, SKU, Can produce now 112),
  the hint, the grid 8 / 15 / 12 / 4 with Shelf 2 / 5 / 3 / 1, every field editable, "Total 39 units · 4 batches (…)", "Materials for
  39 units" (77.22 m / 312 pc / 4,914 m / 39 pc), the tick off, "Nothing to start" with Close (the opening state only), the refusals
  kept, a 60-character product name wraps in the read-only product line, the end screen with the orientation line and "See them on
  Progress"; a delivery, a cancel or a restock after the window opened changes nothing at submit — the existing Start batch starts the
  grid as typed, with no line re-check; Progress's mode unchanged.
- `orders/show.test`: Start batch opens from the card.

> [!example]- Files (3)
> - `resources/js/components/production/start-batch-dialog.tsx`
> - `resources/js/pages/orders/show.tsx`
> - `resources/js/components/production/start-batch-dialog.test.tsx`

#### INV-42-k · Start one product from the order
**Commit:** `feat(orders): the Start one product window (INV-42-k)`

**Tests**
- `start-piece-dialog.test`: the title and description; a 60-character product name wraps in the title; the select's labels with the
  first selected; changing the pair asks again; "Materials for 1 unit"; the no-composition sentence; the short state (the alert
  sentence, the Short by rows, the disabled button described by the sentence); "Nothing to make"; saving and the failure "Couldn't
  start it. Try again."; "P-0007 started" with the sentence, the orientation line and "See it on Progress"; a 404 on submit reads
  "This product is no longer on the order. Close and check the order.".
- `orders/show.test`: the menu item opens the window and focus returns to the split.

> [!example]- Files (4)
> - `resources/js/components/production/start-piece-dialog.tsx` (new)
> - `resources/js/pages/orders/show.tsx`
> - `resources/js/components/production/start-piece-dialog.test.tsx` (new)
> - `resources/js/pages/orders/show.test.tsx`

#### INV-42-l · A piece on Progress: its row, moves and undo
**Commit:** `feat(production): a piece on Progress (INV-42-l)`

**Tests**
- `progress/index.test`: the row P-0007 [Piece], 1 unit, since; the column head "Batch · piece"; the heading "· 1 piece"; the menu
  holds Move back and **Undo one product**, never Print ticket or Print unit codes; the move window without the quantity field, "Move 1
  unit"; Put in stock "Put 1 unit in stock" and its note; the undo sheet "Undo P-0007?" with "Keep it" / "Undo it"; the all-phases
  lines; the 44 px phone row; the dark tokens.
- `move-batch-dialog.test` and `undo-batch-dialog.test`: the piece's words and its single unit.

> [!example]- Files (8)
> - `resources/js/components/production/phase-view.tsx`
> - `resources/js/components/production/move-batch-dialog.tsx`
> - `resources/js/components/production/undo-batch-dialog.tsx`
> - `resources/js/components/production/progress-product-card.tsx`
> - `resources/js/test/fixtures/progress.ts`
> - `resources/js/components/production/move-batch-dialog.test.tsx`
> - `resources/js/components/production/undo-batch-dialog.test.tsx`
> - `resources/js/pages/progress/index.test.tsx`

#### INV-42-m · A piece on the live board
**Commit:** `feat(production): a piece on the live board (INV-42-m)`

**Tests**
- `board-steps.test`: the piece card P-0007, 1 unit, "Just started"; "3 batches · 1 piece"; "and N more" when a piece is in the
  column; the header line adds "· 1 piece"; a piece-only board reads "1 piece · 1 product" and is not empty; no piece → today's words.

> [!example]- Files (5)
> - `resources/js/components/tv/board-steps.tsx`
> - `resources/js/components/tv/board-format.ts`
> - `resources/js/components/tv/board-header.tsx`
> - `resources/js/test/fixtures/tv-board.ts`
> - `resources/js/components/tv/board-steps.test.tsx`

#### INV-42-n · The browser golden path and the docs
**Commit:** `test(production): the INV-42 golden path (INV-42-n)`

**Tests**
- `OrderProductionGoldenPathTest` (browser): Boutique Lina's order reads "The shelf is short by 39 units."; Start batch opens pre-filled
  (8 / 15 / 12 / 4) and starts four batches; the end screen's **See them on Progress** opens Progress; back on the order the chevron
  offers One product, Indigo M · 15 short, and starts P-0007; on Progress the piece moves to Finishing and is put in stock (**See the
  restock**); the order then reads "The shelf is short by 38 units."; at 375 px the split stacks with a 44 × 44 chevron; the tab order,
  dark mode, and no sideways scroll at 320 px.
- `docs/ARCHITECTURE.md` (tech-lead): the production record's `kind`, the piece numbering, the three order routes, and the Progress and
  board counts.

> [!example]- Files (2)
> - `tests/Browser/OrderProductionGoldenPathTest.php` (new)
> - `docs/ARCHITECTURE.md` (tech-lead)

### Contract (frozen before dispatch)

**Routes** (inside `auth` + `verified`; `{order}` and `{line}` route-model bound with `scopeBindings()` and the same digit constraints as
the delivery routes; another workshop's order, or a line of another order, is a 404):

- `GET orders/{order}/lines/{line}/production` — `orders.lines.production.show` — the batch window's pre-fill for that line (g).
- `GET orders/{order}/lines/{line}/production/piece` — `orders.lines.production.piece.show` — the one-product window's short rows and
  the 1-unit materials, re-read for `?colour=<id>&size=<id>` (h).
- `POST orders/{order}/lines/{line}/production/pieces` — `orders.lines.production.pieces.store` — start one piece (h).
- Unchanged and reused: `POST progress/batches` (the order flow's **Start batch** is the existing Start batch),
  `GET progress/products/{product}/materials` (its materials table), and `POST progress/batches/{batch}/moves|stock|undo` for a piece
  (one unit, its label in the messages). No piece route exists on Progress.

**Types** (`resources/js/types/domain.ts`; each lands with the Resource that writes it):

```ts
// The tracker (g): the server's shortfall; the page never subtracts.
export type TrackerRow = TrackerCounts & {
    size: Size;
    on_shelf: number;
    can_deliver: number;
    short: number; // max(0, to_deliver − on_shelf)
};
export type TrackerLine = TrackerCounts & {
    /* …as today… */
    short_total: number; // "The shelf is short by 39 units."
    can_start: boolean;  // by-size or One size line, product not deleted, short_total > 0
};

// GET orders.lines.production.show (g)
export type OrderBatchFill = StartBatchLine & {
    fill: Record<number, Record<number, string>>; // the shortfall per colour × size, '' at 0 (the grid's typed values)
    total: number;                                // 39
    startable: boolean;                           // false → "Nothing to start"
};

// GET orders.lines.production.piece.show (h)
export type OrderPieceOption = {
    colour: Colour;
    size: Size;   // the One size row for a One size product
    short: number;
    label: string; // "Indigo M · 15 short", "Camel · 8 short"
};
export type OrderPieceStart = {
    options: OrderPieceOption[];       // the line's short rows only, product order
    selected: OrderPieceOption | null; // the first, or the pair asked
    can_start: boolean;                // false → "Nothing to make"
    one_size: boolean;
    units: 1;
    rows: MaterialMoveRow[];           // "Materials for 1 unit": Taken, In stock, After, Short by
    has_composition: boolean;
    short_message: string | null;      // "You can't start it now: … runs short. Restock it first."
};

// POST orders.lines.production.pieces (h): { colour_id: number; size_id: number }; flash `piece_started`
export type PieceStarted = {
    id: number;
    number: string;                  // "P-0007"
    product: { id: number; name: string };
    variant: string;                 // "Indigo M", "Camel"
    units: number;                   // 1
};
```

The Progress and board counts (e, f):
- `ProgressBatch` gains `piece: boolean` (true: no `split_from`, `start_line`, `unit_codes` or `joins`); `ProgressPhaseView` gains
  `piece_count`; `ProgressProductCard` gains `pieces`.
- `TvBoardData.production` gains `pieces`; each step gains `pieces`; each card gains `piece: boolean`.
- The page names the pieces wherever they are counted (phase heading, product line, board production line, column) and names batches
  only when above 0: a piece-only phase reads "1 unit · 1 piece · 1 product", a piece-only board "1 piece · 1 product".

**Database** (one migration, reversible):
- `production_batches.kind` `string(8)` default `batch`, CHECK `in ('batch','piece')` on PostgreSQL; every existing row stays `batch`.
- `production_batches.ticket_code` becomes nullable (a piece has no ticket); the unique constraint on `(workshop_id, number)` becomes
  `(workshop_id, kind, number)`, so B-0007 and P-0007 coexist and neither series is reused.
- `production_counters.last_piece_number` `unsignedInteger` default 0, next to `last_batch_number`.
- No other table, no change to `production_cuts`, `production_batch_moves`, `production_units` or `product_restocks`.

**Server words** (the new ones; the card's existing sentences stay word for word):
- "You can't start it now: <stock> runs short. Restock it first." (a per-colour stock is named with its colour, as the batch sentence
  is; the plan's bottleneck stock).
- "The shelf covers this unit now, or the order changed. Close and check the order." (the piece's nothing-to-make, at open and at
  submit).
- "<product> was deleted, so it can't be put in stock. Move the piece back to In cutting and undo it to return its materials."
- The piece's toasts: "<number> moved to <step>.", "<number> put in stock.", "<number> undone. Materials returned to stock."
- The moved-on undo sentence keeps the existing `undoMovedOn($label)`: "<number> has moved on since you opened this page, so it can't
  be undone. Move it back to In cutting first."
- **Nothing to start** is the opening flag only (a non-startable fill); the batch store never re-checks the line, so a submit after
  the order changed starts the grid as typed. **Nothing to make** is the opening flag and the piece's submit refusal (`variant`);
  **Couldn't start the batch/it. Try again.** and **This product is no longer on the order. Close and check the order.** are the
  page's from the failed request and the 404; the caption is formatted from `short_total`.

**Errors**: the batch store keeps `product_id` / `units` / `units.<colour>.<size>` / `unit_labels` and never re-checks the order line;
the piece store answers `variant` (nothing to make) and `units` (short stock), and a missing line or order is a 404; the two GETs
answer 200 with `startable` / `can_start` false when the line can't start.

### Decisions
- **A piece is a production record with a kind, not a second table.** `production_batches.kind = piece` reuses the cut, the materials
  take, Undo, Put in stock, the restock writer and the production lock; a `production_pieces` table would duplicate the costing and
  undo maths and need a union reader for Progress and the board. ADR-0034 records it.
- **Its own number series and label.** `production_counters.last_piece_number` gives P-0007, padded like B-0147; the unique key carries
  the kind, so the two series never meet. A piece has no ticket code, no unit codes, no scan and no joins or splits; the batch-only
  surfaces answer 404 for it.
- **The order flow is a shortcut, not a new production path.** The batch window uses the existing `POST progress/batches` and materials
  preview; only the pre-fill and the fixed product are new. The piece has its own order-line route and `StartPiece`; the start re-reads
  the line and the shelf when it runs, its materials plan is made under the production lock like Start batch's, and a stock change
  answers with the short sentence.
- **The shortfall is the server's.** `OrderShortfall` is the one rule the tracker, the fill and the piece options read:
  `short = max(0, to_deliver − on_shelf)`, `short_total` its sum, `can_start` = by-size or One size line, product not deleted, and at
  least one short row. The page formats the caption and never subtracts.
- **Fresh reads.** The fill and the piece options are read when the window opens, never from the tracker's copy; the tracker's data is
  only for the control and the caption.
- **Counts apart, and a count is named when it is above 0.** Progress and the board count `batches` and `pieces` in the same grouped query
  (no union, no extra query per row); `piece` flags the rows and cards. A place that holds pieces names them: the phase heading, the
  product line, the board's production line and the column ("· 1 piece", the UI card's words). Batches are named when above 0, as the
  product line already does ("1 unit · 1 piece"); a phase or a board holding only a piece never reads "0 batches". The Progress column
  head is **Batch · piece** (the UI card's words). The words of a count are the page's from the server's figures.
- **The split control is Button + DropdownMenu**, not a new dependency: one named group, two segments that share a border, 36 px on a
  fine-pointer desktop and 44 px on a phone and a coarse pointer, 48 px menu rows on touch, the ring on each segment, Esc back to the
  chevron, and focus back to the main segment when a window closes. Mark delivered keeps its word, rule and reason.
- **The orders' maths, the materials formulas, the production locks and the restock writer don't change.** A piece takes exactly one
  unit's amounts through the same `CuttingPreview` and `CuttingCalculator`, and Put in stock writes the same `RecordRestock`.
- **One card, 14 commits.** The human kept the card whole; the build order below is the only slicing.

### Order
Wave 1 (backend): a → b. Wave 2 (backend, disjoint files): c and d in parallel. Wave 3 (backend, one after the other because they share
`routes/web.php` and `domain.ts`): e → f → g → h. Wave 4 (frontend): i → j → k on the order side; l and m in parallel on Progress and
the board (disjoint files) once e and f have landed. Wave 5: n. `composer test:pgsql` after a and at the end; the browser suite at n.

### Risks
- **The piece rides the batch table.** Every batch-only path gets a kind guard and a test: scan by number and ticket code, work tickets,
  unit codes, joins and splits; the model's label and ticket code branch. A missed guard would treat P-0007 as B-0007 → the guards and
  the schema test pin it; a regression in Start batch, Move, Put in stock or Undo shows in their unchanged tests.
- **The unique key changes and `ticket_code` becomes nullable.** The migration runs on SQLite and PostgreSQL (parity after a); existing
  rows stay `batch`. Rolling back after pieces exist cannot recreate `(workshop, number)` without a clash: the down says so and is a
  dev-only path, recorded in ADR-0034.
- **The order line can change under the window.** The piece start re-reads it when it runs (its materials under the production lock);
  the batch start is the existing Start batch, so what was typed is what starts (the order is a shortcut, never a reservation). The
  piece's tests cover a delivery, a cancel and a restock before its start; the batch window's test covers that they change nothing at
  submit.
- **The Start batch window is shared with Progress.** The order mode is a prop, the Progress mode's tests stay green, and the order mode
  has its own tests (fixed product, pre-fill, hint, end screen). The dialog's focus trap and Esc behaviour stay the same.
- **Focus and the split control.** Two tab stops, the ring per segment, Esc to the chevron, and focus back to the main segment even when
  the window was opened from the menu (the menu item unmounts): the page stores the main segment, not `document.activeElement`.
- **The public board answer grows.** Only counts and a `piece` flag, no ids and no PII; the allow-list test and the query-budget test
  extend, and the existing board tests without pieces stay unchanged.
- **Progress pagination and the board's query budget.** One table keeps the phase view's pagination and the board's grouped reads; the
  counts are two sums in the same queries. The query-budget test runs with 40 mixed records.
- **A deleted product and the undo.** Put in stock refuses with the piece's words; Undo one product still returns the 1 unit's materials
  (the cut is remembered), and no unit of a deleted product reaches the shelf; the undo of the restock leaves the piece out of Progress.
- **Contract drift.** Each Resource and its `domain.ts` type land in the same commit, and the fixtures that read them change there too;
  `npm run types:check` is the guard. The Frontend steps consume only the types e, f, g and h froze.
- **INV-5, INV-31, INV-17 and INV-40 are touched.** The existing Start batch, Move, Put in stock, Undo, Progress, board, ticket and
  scan tests run unchanged; the piece's tests are additive. The golden path walks both halves (a batch and a piece) through the real
  screens.
