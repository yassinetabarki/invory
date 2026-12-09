# Invory — product roadmap

> Owner: **product-owner** · Last updated: 2026-12-09 (INV-42 cards approved; the tech-lead's Technical work is next)
> INV-10 is done (`76b1770`), so new cards can be added again. INV-2 is done (`46af1cc`, `ab313eb`, `4088200`). INV-8 is done (`9f93175` … `3b55319`). INV-4 is done, with INV-12 (accepted 2026-11-02, on `PI-DEV`). INV-5 is done (accepted 2026-11-02, on `PI-DEV`). INV-15 is done (accepted 2026-11-03, on `PI-DEV`). INV-3 is done (accepted 2026-11-06; `2575dd0` … `cbdae79`, `aeee262`). INV-18 is done (2026-11-07, `e069997`), INV-16 is done (accepted 2026-11-09 without a click-through; `e01b2ea`) and INV-21 is done (accepted 2026-11-13; `3393a0b`). INV-31 ("Every move joins its start's batch", carved out of INV-17) is done (accepted 2026-11-14; `88ad89a`, `0cc198a`, `2a7da95`, `eb40a9f`). INV-17 (per-unit QR codes themselves) is done (accepted 2026-11-16; `7faa6bb`, `aff6d03`; docs `b104bed`). `composer test:pgsql` is now green and the dev-database migration has run, closing the items left owed by INV-21 and INV-31 too. INV-34 (Fast scanning on by default) is done (accepted 2026-11-20; `335c49f`, docs `03058c3`). INV-20 (One package manager and one lock file) is done (accepted 2026-11-30 without a click-through; `300f08f`, `43e3e00`). INV-19 (The orders golden path runs against today's New order page) is done (accepted 2026-11-30 without a click-through; `704a2d1`). INV-32 (Order status with the thirteen labels) is done (accepted 2026-12-01 after the click-through; a `d73039a`, b `a1611ec`, c `8b404fc`, d `7c637b0`, e `a6f3ba9`, f `54593a2`, g `d188af6`, h `9b4c910`, fix `988c166`, docs `e7ca536`). INV-39 (Order delivery and prices) is done (accepted 2026-12-02; a `3fd791b`, b `5bc2087`, c `78746e8`, d `69e95b6`, e `e093725`, fix `7288f51`; UI card `3d170f6`). INV-38 (The wider Orders grid) is done (accepted 2026-12-04; a `36b7e6d`, b `cc6471b`, c `e79d129`, d `753a2c9`, fix `7ac623a`; docs `146a8f5`, `c4b2c14`, `b1bfb25`, `d502452`). INV-27 (TV link and access) is done (accepted 2026-12-07; a `1fb7ed8`, b `136a445`, c `073820b`, d `e5b5900`, e `c147238`, fix `f3cfcc8`; docs `6e3b549`, `89abdce`, `4b3a9b7`). INV-40 (Live production board) is done (accepted 2026-12-08; a `ef720fd`, b/c `ad7d51a`, d/e/f `671b3f9`, g `52c42a7`; docs `50cbc28`; test fixes `2b3de13`, `7e81301`). Next: INV-42, then INV-9, INV-7 (D-42). `INV-33` is confirmed as the tech-lead's small
tech-debt item from the INV-17 delivery (see TECH-DEBT.md). Added 2026-11-17: INV-34 (Fast scanning on by default, the human's small
request, size M; done 2026-11-20 after two fix rounds, D-39 and D-40) and INV-35 (more detail in the scan log, `Idea`). `INV-36` is the tech-lead's tech-debt item from that delivery (confirmed); `INV-37` (`Idea`) holds the Scan page polish from its reviews, after INV-38. `INV-42` (`Ready` 2026-12-09) is the human's request to start production from an order when the shelf is short, **placed first on 2026-12-08, before `INV-9`**; its ten answers are in and its **One product** mode is a new per-unit record with no batch number, so the card is **L**, kept as one card. The development card is approved; the tech-lead's Technical work is next. Next free ID: INV-43.

## Product goal
A small fashion workshop knows, at any moment, what each product costs to make, how many it can make from the stock
on its shelves, which material will run out first, and how sales are going. It does this without a spreadsheet and
with exact numbers.

## NOW — Colour × size variants
Each product comes in fixed colours and in its sizes. Every colour-and-size variant has its own stock and barcode.
Finished products can be restocked, orders belong to clients, and one page shows how production is going.
Work goes one item at a time, in the order below. A UI card comes first, then the development card.

| ID     | Feature                                            | Status        | Goal                                       |
| ------ | -------------------------------------------------- | ------------- | ------------------------------------------ |
| INV-1  | Colours: a fixed list                              | `Done`        | Every product has colours from a list      |
| INV-10 | The PostgreSQL check runs to the end (tech)        | `Done`        | The check INV-2 needs runs to the end      |
| INV-2  | Product sizes × colours: stock per colour and size | `Done`        | Know the shelf stock of each variant       |
| INV-8  | Barcodes for every colour and size                 | `Done`        | Every variant gets its own barcode         |
| INV-4  | Clients, found by phone on New order (+ INV-12)    | `Done`        | Orders belong to a client                  |
| INV-5  | Production for the shelf: a progress page          | `Done`        | See where every batch is in production     |
| INV-3  | Restock of finished products                       | `Done`        | Add finished units to the shelf at once    |
| INV-18 | Sizes chosen per product, managed in Settings      | `Done`        | Each product has the sizes it really has   |
| INV-16 | Material use per colour and size                   | `Done`        | Each size and colour uses its own material |
| INV-21 | Material stock per colour                          | `Done`        | A material has its own stock per colour    |
| INV-31 | Every move joins its start's batch (from INV-17)   | `Done`        | Progress doesn't scatter one start's units |
| INV-17 | Per-unit QR codes, moved one by one                | `Done`        | Follow each unit, not only its batch       |
| INV-34 | Fast scanning on by default                        | `Done`        | Scanning moves units without a popup       |
| INV-20 | One package manager and one lock file (tech)       | `Done`        | Every install uses pnpm and one lock file  |
| INV-19 | The orders golden path runs on today's page (tech) | `Done`        | CI's orders browser check is honest again  |
| INV-32 | Order status with the thirteen labels              | `Done`        | A hand-set status, one of thirteen labels  |
| INV-39 | Order delivery and prices                          | `Done`        | City, Address and a saved price on the order |
| INV-38 | The wider Orders grid                              | `Done`        | The Orders page as one row per order       |
| INV-27 | TV link and access                                 | `Done`        | A private TV link and the Open on TV dialog |
| INV-40 | Live production board                              | `Done`        | The board the TV link opens                |
| INV-42 | Start production from an order                     | `Ready`       | Start what an order is short of            |
| INV-9  | Print barcode labels                               | `Ready`       | Print a label for a variant, or a sheet    |
| INV-15 | Work tickets and the Scan page                     | `Done`        | Move a batch on by scanning its ticket     |
| INV-12 | Refactor the order, 1 of 3: client first           | `Done`        | Built within INV-4                         |
| INV-13 | Refactor the order, 2 of 3: product search, stock  | `UI approved` | See what is in stock when taking an order  |
| INV-14 | Refactor the order, 3 of 3: tracker, from shelf    | `UI approved` | See where an order stands at a glance      |
| INV-7  | Bigger tap targets on the Settings pages (Could)   | `Idea`        | Settings are easy to use on a phone        |
| INV-41 | Workshop timezone for the daily figures            | `Idea`        | Days follow the workshop's own timezone    |

INV-5's UI card was reopened, rewritten and validated again on 2026-11-01: finished products are not tied to an order, so Progress
makes products for the shelf and an order is served from the finished stock. INV-12 is built within INV-4 (D-22), INV-13 comes after INV-5, INV-14 after INV-13 and INV-7 after INV-14. INV-6 is a tech-lead item (the colour picker row's swatch edge). It has no card and is not in
the order.

- D-42 (2026-12-08; completed 2026-12-09): `INV-42` (Start production from an order) comes **first**, ahead of `INV-9`: `INV-42` → `INV-9` → `INV-7` → `INV-41`. Six shortcut answers are in (shortcut only, on each product card, the shortfall pre-filled, a product colour short on stock only, units To deliver only). **Answered 2026-12-09:** the **One product** mode is **one physical unit**, a new per-unit production record with no batch number, taking 1 unit's materials and adding 1 unit to stock, available only from the order page's product card; Progress's Start batch stays as today. `INV-42` is **L**, kept as one card by the human (the tech-lead may slice the build into steps).
- D-20 (2026-10-24): the card flow is paused for this rework. Every older open story is on hold.
- D-21 (2026-10-24): the order is INV-1, INV-2, INV-3, INV-4, INV-5.
- D-29 (2026-11-06): INV-18 (sizes chosen per product, managed in Settings) came first and is done (2026-11-07); INV-16 was on hold until then. Decided with it: one workshop-wide size list, the category pre-selects sizes on Add product, existing products keep their sizes, a size is never deleted and a used size can't be taken off a product, at least one size per product, order by position in Settings.
- INV-31 is done (accepted 2026-11-14 after the ui-ux-designer's review, one small fix round inside the card, and a click-through;
  code `88ad89a`, `0cc198a`, `2a7da95`, `eb40a9f`).
- INV-17 is done (accepted 2026-11-16 after the ui-ux-designer's review, one more fix round inside the card, and a click-through;
  code `7faa6bb`, `aff6d03`; docs `b104bed`). `composer test:pgsql` is now green (3,373 tests, 30,626 assertions) and `php artisan
  migrate` has run on the dev database `laravel` — this closes the PostgreSQL items left owed by INV-21 and INV-31 as well.
  `INV-33` (minor tech debt from this delivery) is confirmed, see TECH-DEBT.md.
- D-37 (2026-11-14): the human approved the tech-lead's Technical work for INV-31 and INV-17 (steps e–p). Both moved to `Planned`;
  INV-31 is now `Done`.
- D-36 (2026-11-13): INV-17 (per-unit QR codes) is split: INV-31 ("Every move joins its start's batch") takes the "every move joins"
  rule, the "no units left" ticket refusal and the Progress card's "Split from …" / start-line display, built and accepted first
  because it changes INV-5's behaviour app-wide; INV-17 keeps the unit codes themselves. INV-17's work also moves ahead of INV-27 in
  the queue. Order: INV-31, INV-17, INV-27, INV-9, INV-7.
- INV-21 is done (accepted 2026-11-13; code `3393a0b`, docs `f8155da`). Still owed once Docker is up: the PostgreSQL parity run and `php artisan migrate` on the dev database.
- D-35 (2026-11-13): after the review fixes, a product with only some colours lacking a cost keeps its cost and margin ranges for the costed colours plus one "No unit cost yet. Add … to …." line per missing colour; the Products list is unchanged; more leftovers join INV-28.
- D-34 (2026-11-13): the acceptance review of the delivered INV-21 decided, all recommended options: cards corrected (colour order, "Material created.", "In stock", product named in the Add-colour texts, "No unit cost yet. Add Light wash to Denim 12oz.", focus, button name, small wording); a fifth touch joins INV-26; the designer's other findings wait as INV-28.
- D-32 (2026-11-09): the tech-lead's eight questions on INV-21 answered (ranges per colour, no reorder level means never Low, no cost for a missing colour, mixed-grid wording for Start batch, switch labels in the history, nothing returned to a colour that is gone); six criteria edited and awaiting re-approval; INV-21 is size XL; four small UI touches wait as INV-26.
- D-31 (2026-11-09): INV-16 accepted without a click-through; decided with its UX review: a blank switch opens the first colour, the Composition footer badge follows the list badge, a One size grid field is "Indigo, One size", "Choose a material first." on a line with no material, a quiet line when a colour with quantities is taken off, a straight switch back restores the typed quantity, the Capacity by colour skeleton stays; polish goes to INV-25. Order: INV-21, INV-17, INV-9, INV-7.
- D-30 (2026-11-08): INV-21 (material stock per colour, optional cost per colour) is registered and comes right after INV-16, before INV-17.
- D-27 (2026-11-06): INV-16 comes first, ahead of INV-9 and INV-7.
- D-28 (2026-11-06): INV-17 (per-unit QR codes, alongside batch tracking; the user chooses the mode) comes after INV-16 and before INV-9. Its UI card is `Approved` and its development card is `Ready` (approved 2026-11-06, [INV-17-per-unit-qr.md](stories/INV-17-per-unit-qr.md)); it also changes INV-5's splitting: every move joins the batch of the same start already in the phase (batches already side by side are left as they are; the next move joins the lowest-numbered one).
- D-24 (2026-11-02): INV-5 comes next, ahead of INV-3's acceptance and INV-9; INV-15 (work tickets and Scan) is split from it and follows INV-9.
- D-25 (2026-11-02): INV-15 comes next, ahead of INV-3's acceptance and INV-9; its Ticket size part waits for INV-9's Settings › Labels.
- D-22 (2026-11-02): INV-4 comes next, before INV-9 and INV-3; New order uses INV-12's phone-first Client card, so INV-12 is built within INV-4.

**Exit criteria:** to be set with the card of each item.

## VISION — not scheduled
- Suppliers and purchase orders
- Unit conversions in compositions
- A SKU and a price per size, and a page to edit the size lists
- Sub-assemblies (a bill of materials with several levels)
- Several people in one workshop: invitations, roles and permissions
- Cost history snapshots
- Setting stock aside for orders not yet cut
- A REST API and a mobile app

## Done
Phases 1 to 3 and the first Phase 5 work, plus INV-1, INV-2, INV-8, INV-10, INV-4 (with INV-12), INV-5 and INV-15. See [STATUS.md §4](STATUS.md#4-delivery-history) and the
[backlog archive](archive/backlog-2026-10-14.md).
