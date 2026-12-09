# Invory — Product Backlog

> [!info] Quick Links & Ownership
> **Owner:** `product-owner` (order, wording, acceptance criteria) · **Technical Detail:** `tech-lead` ([TECH-DEBT.md](TECH-DEBT.md), [plans/](plans/README.md))
> **Phases & Goals:** [ROADMAP.md](ROADMAP.md) · **Progress:** [STATUS.md](STATUS.md)

> [!history] Last Cleaned: 2026-11-09
> - **INV-27 Done** (accepted by the human 2026-12-07 after the click-through; code a `1fb7ed8`, b `136a445`, c `073820b`,
>   d `e5b5900`, e `c147238`, fix `f3cfcc8`; docs `6e3b549`, `89abdce`, `4b3a9b7`; all on `main`, not pushed). The private TV
>   link/access, the **Open on TV** dialog, the look, lifecycle, revocation and public shell ship. The fix round closed the designer's
>   five should-fix and the former-member/pgsql notes; accepted notes are the two **Close** names later, the browser clean-context
>   internals, the clipboard text not read, the public shell empty until INV-40, and INV-27/INV-40 ship together. It left the open
>   list. **Next: `INV-40`, then `INV-9`, `INV-7`.** Next free ID **INV-41**.
> - **INV-27 and INV-40 approved** (2026-12-04, human): the TV board header is **Live production** (no workshop name/S-46); **INV-27**
>   is the **TV link and access** card and **`INV-40` · Live production board** is the board half. Both are `Ready`; the order is
>   **INV-27 → INV-40 → INV-9 → INV-7**; next free ID **INV-41**. The tech-lead re-plans INV-27's existing unsplit Technical work now
>   and adds INV-40's later.
> - **INV-38 Done** (accepted by the human 2026-12-04 after the click-through; code a `36b7e6d`, b `cc6471b`, c `e79d129`,
>   d `753a2c9`, fix `7ac623a`; docs `146a8f5`, `c4b2c14`, `b1bfb25`, `d502452`; all on `main`, not pushed). The Orders list is the
>   eleven-column grid with the client's phone and source, the pinned Date/Full name/actions and the labelled sideways scroll,
>   Date/Status sorting, the compact phone card and the states. The 44 px coarse-pointer targets, the growing Total and the sr-only
>   **Empty** are in; no stock, unit, sale or tracker change. The tech-lead APPROVED all four steps and the fix round; accepted notes are
>   the pagination loading state, the status-desc Sort select wording and the 12-digit PostgreSQL visual gap. Deferred later candidates
>   (no IDs yet): the **Other** source's free text in the Source cell, and the loading `aria-busy`/hint `aria-describedby` polish. Gates
>   green: `composer test` 3,496 (3,387 passed, 109 skipped), Vitest 1,746 at 50% (known flake), `npm run check` 428/421, types 0,
>   build, browser 8/8 (259 assertions); no pgsql (no DB change); query budget 11. It left the open list.
>   **Next: `INV-27`, then `INV-9`, `INV-7`.** Next free ID is **INV-40**.
> - **INV-39 Done** (accepted by the human 2026-12-02 after the click-through; code a `3fd791b`, b `5bc2087`, c `78746e8`,
>   d `69e95b6`, e `e093725`, fix `7288f51`; UI card `3d170f6`; all on `main`, not pushed). The order holds its own **City** and
>   **Address 1** (New follows the client's City until edited; Edit keeps the saved one) and the price snapshot (each line's unit price at
>   save, the stored total, `prices_saved_at`, the old-order and saved-null rules). The form shows the saved/current prices and the
>   read-only **Total price**; the order page shows the total or **No price**, the partial **1 product has no price.** / **N products have
>   no price.**, each card's **Unit price** and **Deliver to**. The b step's stale-marker race was fixed under the lock with a regression
>   test; the seven UX findings were closed in `7288f51`. It changes no stock, unit, sale, note or tracker. Gates green: `composer test`
>   3,486 (3,377 passed, 109 skipped, 31,494 assertions), Vitest 1,720, `npm run check` 426/419, `npm run types:check` 0, build,
>   `composer test:browser` 8/8 (238 assertions), PostgreSQL 3,446/3,446 at a and 3,486/3,486 final. It left the open list.
>   **Next: `INV-38`, then `INV-27`, `INV-9`, `INV-7`.** Next free ID is **INV-40**.
> - **INV-38 split and approved** (2026-12-01, human): the old card is split into **`INV-39` · Order delivery and prices** (new,
>   `Ready`, M) first, then **`INV-38` · The wider Orders grid** (trimmed, `Ready`, M). The order is **INV-39 → INV-38 → INV-27 →
>   INV-9 → INV-7**; next free ID is **INV-40**. The human approved both cards and the length errors **City must be 60 characters or
>   fewer.** / **Address 1 must be 200 characters or fewer.** on 2026-12-01. The browser/price tests set the card's example (Indigo,
>   TND 89/69, TND 6,520, Instagram) and the demo catalogue is untouched. The UI card amendments (line prices, **No price**, **1 product
>   has no price.**, **N products have no price.**, **Prices are saved with the order.**, City 60/Address 200) are approved 2026-12-01.
> - **INV-32 Done** (accepted by the human 2026-12-01 after the click-through; no click-through defects reported; code a `d73039a`,
>   b `a1611ec`, c `8b404fc`, d `7c637b0`, e `a6f3ba9`, f `54593a2`, g `d188af6`, h `9b4c910`, fix `988c166`; docs `e7ca536`; all on
>   `main`, not pushed). The thirteen fixed French labels are the hand-set **Order status** (Confirmé by default); the Orders list has
>   the neutral pill/picker and the **Delivery** + **Order status** filters; Edit order and New order have the field; the order and
>   client pages show it read-only. It is a label only: no stock, unit, sale or tracker write, no block on Edit/Delete/Mark
>   delivered/Cancel units; any member; no history. The acceptance fix round closed the designer's S1–S4 (filter wrap, visible labels,
>   accent type-ahead, dialog role). The 375 px sheet, dark mode and 320 px were checked in the click-through. **The client page's
>   Delivery filter label stays for a later copy pass.** It left the open list. **Next: `INV-39`, then `INV-38`, `INV-27`, `INV-9`, `INV-7`.**
> - **INV-32 and INV-38 approved** (2026-11-30): the human approved both development cards and the old-order price rule — orders
>   recorded before INV-38 show **No price** until saved again; that save takes the products' prices at that moment. Both cards are
>   `Ready`, on the approved [UI card](stories/INV-32-orders-grid-ui.md); the order stays **INV-32 → INV-38 → INV-27 → INV-9 →
>   INV-7**, and the tech-lead adds the Technical work next. Next free ID is **INV-39**.
> - **INV-19 Done** (accepted by the human 2026-11-30 without a click-through; code `704a2d1`). The orders browser golden path now walks
>   today's New order page: the client's phone first (new-client note), Search products, both colour × size grids (50 + 30 = 80 units),
>   save, the order page's tracker at 0 of 80, and the first Orders row (80 to deliver, 0 delivered, Not started). Test-only: one file,
>   no app, copy, seed or CI change. The old cutting half is not recreated (INV-14 removed it; Start batch is covered on Progress). It
>   left the open list. **Next: `INV-39`, then `INV-38`, `INV-27`, `INV-9`, `INV-7`.**
> - **INV-20 Done** (accepted by the human 2026-11-30 without a click-through; code `300f08f`, docs `43e3e00`; both on `main` and
>   pushed). pnpm 12.16.1 is the only package manager and `pnpm-lock.yaml` the only lock file (`package-lock.json` deleted); every
>   install (`composer setup`, `composer ci:check`, the CI jobs, the README, `docs/SETUP.md`) uses `pnpm install --frozen-lockfile`,
>   and a stray `npm install` is refused. ADR-0033 records it; TECH-DEBT shows it done and INV-33 part (c) closed. CI proof comes with
>   the next push. It left the open list. **Next: `INV-39`, then `INV-38`, `INV-27`, `INV-9`, `INV-7`.**
> - **D-41 (2026-11-21, human):** order change. The tech-lead's tech items go first: **`INV-20`** (one package manager, pnpm only; card
>   [INV-20](stories/INV-20-one-package-manager-one-lock-file.md), Technical work approved 2026-11-21, `Planned`; done 2026-11-30, see
>   the note above), then **`INV-19`**
>   (the stale orders browser test that keeps CI's golden path job red; done 2026-11-30, see the note above), then `INV-32`,
>   `INV-27`, `INV-9`, `INV-7`. `INV-35`, `INV-36` and `INV-37` stay as they are.
> - **INV-34 Done** (accepted by the human 2026-11-20 after the click-through; code `335c49f`, docs `03058c3`; two commits on `main`,
>   nothing pushed). The Scan page's switch **Move units as soon as I scan** now starts **On**, covers batch tickets and a QR link opened
>   from the phone's own camera (toast "Scanned B-0147-04."), asks first only when a ticket or unit moved less than 2 minutes ago, and
>   keeps one queue so a second scan made in a hurry is never lost. All eight criteria are ticked on the card. The human re-approved
>   the reworded AC-4 (D-40) by accepting. It left the open list; D-39 and D-40 stay below. **The red `npm run types:check` left open then
>   (21 errors in 12 untouched files, a mismatch of the two Inertia packages in `node_modules`) is closed by `INV-20`.** **Not tried on a real phone:** the 375 × 667 confirm was measured in the browser test only, and the 5
>   second ceiling and the "may have moved" card are covered by tests only. **Next: `INV-32`, then `INV-27`, `INV-9`, `INV-7`.**
>   `INV-35`, `INV-36` and `INV-37` stay as they are.
> - **D-40 (2026-11-20, human, all the recommended options):** after the designer's UX review of the `INV-34` delivery, decided: (1) a
>   **second fix round inside `INV-34`**, before the click-through, changing **AC-4**: the just-moved confirm opens with the keyboard
>   on its title, so a scanner's Enter does not press its buttons, and a scan made while it is open is not applied; (2) the confirm's
>   switch line becomes a plain muted sentence under the warning (no box) and at 375 × 667 px the title, warning and both buttons are in
>   view, the middle scrolling if needed; (3) a move confirmed from the just-moved confirm should also show the result card with its
>   "Wrong batch?" / "Wrong unit?" links: **yes**, collected in **`INV-37`** (not in this fix round); (4) "Not moved" with the switch
>   Off stays as built. The edited AC-4 is re-approved by the human at the click-through. Next free ID is still **INV-38**.
>   Answers to the tech-lead's two questions (after the fix round was delivered), both as built: scans already waiting when the
>   just-moved confirm opens are kept and run in order after it closes (AC-8 unchanged), and scans made while it is open are dropped;
>   with the switch Off the just-moved confirm keeps its first focus on the move button, left to `INV-37`.
> - **D-39 (2026-11-20, human, all the recommended options):** `INV-34` was delivered and reviewed (acceptance review by the
>   product-owner, UX review by the ui-ux-designer: no blockers). Decided: (1) a **fix round on `INV-34`** before the click-through: a
>   result card and its links survive turning the switch On or Off (AC-7); the arrival toast is neutral in tone (AC-5); a second scan
>   made while the first is moving waits its turn and none is dropped, with a ceiling of about 5 seconds and the fallback "B-0147-04
>   may have moved. Check Your scans today." (new AC-8); the just-moved confirm reads warning, then the switch line, then the batch note
>   (AC-4); (2) a batch or unit put in stock at once also gets the link "Wrong batch? Undo the restock." / "Wrong unit? Undo the
>   restock." next to **See the restock** (AC-2, AC-3); (3) accepted as built: a reload of Scan after a camera arrival shows the empty
>   page (the link is replaced in history; opening the same link again asks first), and a freshly split batch's ticket moves at once;
>   (4) **`INV-36`** is the tech-lead's tech-debt item (flash lost while a deferred read is loading) and is confirmed; **`INV-37`**
>   (`Idea`) collects the polish from the review, to be written after `INV-34` is accepted and placed after `INV-32`. Next free ID is
>   now **INV-38**.
> - **D-38 (2026-11-19, human):** `INV-34`'s development card is approved (**`Ready`**; the human said "start", read as all the
>   recommended answers). Decided: (1) a ticket or a unit moved less than 2 minutes ago still opens the confirm with its warning
>   (the rule units already have), everything else moves at once; (2) a camera link shows the toast "Scanned B-0147-04." (ticket:
>   "Scanned B-0147."), beside the result card, never replacing it; (3) a ticket's camera link also moves at once; (4) the On help
>   sentence, the field hint and the idle line change as written in the card; (5) `INV-35` stays at the end of the list. Next: the
>   tech-lead's Technical work.
> - **Added 2026-11-17:** `INV-34` (Fast scanning on by default) — a small request from the human: "remove the popup when scanning
>   progress". Decided with them: keep INV-17's switch **Move units as soon as I scan**, make it **On** the first time a device opens
>   the Scan page, and let it cover batch tickets and a link opened from the phone's own camera too (a toast says it was scanned), so
>   the confirm window only shows when someone turns it Off or a second scan could be a mistake. Status `Draft`, size M; no UI card
>   (the screens are INV-17's approved ones). Place decided by the human: first, before `INV-32` and `INV-27`. **Card `Ready` 2026-11-19 (D-38, below); Technical work approved the same day, so `Planned`.** `INV-35` (Idea): more
>   detail in the scan log / history, which the human asked for as a separate card. Next free ID is now **INV-36**.
> - **INV-17 Done** (accepted by the human 2026-11-16 after the click-through; code `7faa6bb` (the feature), `aff6d03` (PostgreSQL
>   parity fix); docs `b104bed`). A unit gets its own QR code (**B-0147-03**) and a unit label; scanning it moves or puts in stock
>   only that unit; batches and tickets keep working as before. New: the tick **Also print a QR code for each unit** at Start batch,
>   **Print unit codes**, **Unit label size** in Settings › Labels, the Scan page's unit confirm and **Move units as soon as I scan**
>   switch. It left the open list. `composer test:pgsql` is now green (3,373 tests, 30,626 assertions) and the dev database `laravel`
>   is migrated — nothing still owed. **Fixed in the same round** (the ui-ux-designer's review): every Scan-page outcome (moved, put
>   in stock, Not moved, a refusal, Couldn't load) shows in one slot, replacing the one before it, whether fast scanning is On or Off;
>   the Start batch tick's whole boxed row ticks the box; Print unit codes opens with focus on its print button; dark-mode red error
>   text reads at 4.5:1 or more; the Progress header's button reads **Scan**, not "Scan a ticket". `INV-33` (minor tech-debt
>   clean-up) was proposed by the tech-lead with this delivery and is already in [TECH-DEBT.md](TECH-DEBT.md). **`INV-27` is next**,
>   then `INV-9`, `INV-7`.
> - **Added 2026-11-15:** `INV-32` (Orders grid with a working status) — a request from the human: a wider Orders data grid (Date,
>   Full name, Phone, Status, City, Address 1, Product and variant, Total price, Note, Source, Quantity) and a manual order status of
>   13 values that can be changed from the grid and from Edit order. Status `Idea`; waits for the human's answers to the
>   product-owner's questions and for the ui-ux-designer. Proposed place: right after `INV-17`, before `INV-27` (the human decides).
>   Next free ID is now **INV-33**.
> - **INV-31 Done** (accepted by the human 2026-11-14 after the click-through; code `88ad89a` (a) · `0cc198a` (b) · `2a7da95` (c) ·
>   `eb40a9f` (d)). A move into a phase now joins the batch already there for the same start instead of always making a new one; the
>   batch card on Progress shows **Split from …** and a start line; a ticket of a batch whose units all moved on names the batch that
>   holds them now. It left the open list. **Still owed once Docker is up:** `composer test:pgsql` (untested PostgreSQL-only composite
>   keys and CHECK swap) and `php artisan migrate` on the dev database `laravel` (never run by an agent). **Logged, optional:** one
>   test-coverage gap (a joined batch's ticket whose holder was later undone) the tech-lead may want in `TECH-DEBT.md`. **`INV-17` is
>   next.**
> - **Added 2026-11-14 (product-owner + ui-ux-designer, INV-31 delivery review):** the screen-reader live region on the Move window's
>   join/split note and the keyboard reachability of the Progress start line's full text (both first raised by the tech-lead) are
>   fixed inside `INV-31` itself, in one more small round, together with a phone-layout fix (the start line and "Split from …" become
>   full-width rows at 375 px, matching the approved board, instead of a squeezed top-right block) — not carried as separate backlog
>   items.
> - **Added 2026-11-14 (D-37):** the human approved the tech-lead's Technical work for both `INV-31` and `INV-17` (steps e–p). Both
>   cards move to **`Planned`**. Next: the tech-lead dispatches `INV-31`'s build first, then `INV-17`'s.
> - **Added 2026-11-13 (D-36):** `INV-17` (Per-unit QR codes) is split in two. **`INV-31`** ("Every move joins its start's batch") carries
>   steps a–d of the tech-lead's plan: every move on Progress joining the batch of the same start already in the destination phase
>   (with or without a QR code), the "no units left" ticket refusal, and the "Split from …" line and start line on the Progress card.
>   It is built and accepted first, because it changes INV-5's behaviour for every workshop. `INV-17` keeps steps e–p: the unit codes
>   themselves, printing, scanning and fast mode. `INV-31` points at the already-approved [INV-17-per-unit-qr-ui.md](stories/INV-17-per-unit-qr-ui.md)
>   rather than a UI card of its own (nothing in its scope is undrawn there). The human also moved `INV-17`'s work ahead of `INV-27` this
>   session. **Order now:** `INV-31` → `INV-17` → `INV-27` → `INV-9` → `INV-7`. Next free ID is now **INV-32**.
> - **INV-21 Done** (accepted by the human 2026-11-13; one code commit `3393a0b`, docs `f8155da`, not one per criterion, as the human chose). A material keeps **One stock for all colours** or **Stock per colour** (with an optional **Cost per colour**); "Can produce now", Start batch and Undo batch, Restock, the material's history, the Inventory value and the dashboard follow each colour. It left the open list; the decisions D-30, D-32, D-34 and D-35 stay under "Decisions". **Still owed once Docker is up:** `composer test:pgsql` (the PostgreSQL parity run, 97 tests skipped on SQLite) and `php artisan migrate` on the dev database `laravel` (never seeded). **Next in the recorded order (D-33): `INV-27`, then `INV-17`, `INV-9`, `INV-7`.** Small leftovers wait as `INV-26` and `INV-28`; the tech-debt items are `INV-29` and `INV-30`.
> - **Added 2026-11-13 (D-34):** the human decided the acceptance review of the delivered `INV-21`, all recommended options. Corrections went into the `INV-21` cards (wording and states, listed under D-34 below and in [STATUS.md](STATUS.md)); a fifth touch joined `INV-26`; the designer's remaining findings became `INV-28` (`Idea`, Could / S). The tech-lead's two small tech-debt items from the INV-21 delivery took `INV-29` and `INV-30` (see IDs & History). Next free ID is now **INV-31**. `INV-21` stays `Ready` until the human accepts and the commits land.
> - **Added 2026-11-11:** `INV-27` (Live production screen) — an idea from the human: a read-only board that follows the Progress page and shows newly arrived orders, opened in its own browser window for a TV in the workshop, updating by itself. Status `Idea`; the human asked to start with the UI design. Place decided by the human the same day: right after `INV-21`, before `INV-17` (see Item Details). **UI card `Approved` 2026-11-12.** Next free ID is now **INV-28**.
> - **INV-16 Done** (accepted 2026-11-09 by the human **without a click-through**: the 10-step click-through script was not run; one code commit `e01b2ea` covers steps INV-16-a … INV-16-m and the fix round of the UX review's ten items; docs `7548753`: cards, ADR-0027 accepted, tech debt INV-22 to INV-24 proposed). A composition line is **Same for every variant** or **By colour and size**; "Can produce now" shows guaranteed beside best, with Capacity by colour; cost and margin are ranges; Start batch and Undo batch work per colour and size; a size with saved quantities is locked. It left the open list. **Next (D-31): INV-21, then INV-17, INV-9, INV-7.** **Decided with the UX review (D-31):** a blank switch opens the first colour; the Composition table's footer badge follows the list badge ("16–112 units", "0–112 units" in warning, "Can't produce" only when best is 0); a One size field is named "Indigo, One size"; "Choose a material first." on a line with no material; taking a colour off shows a quiet line under Colours; switching straight back restores the typed quantity and asks nothing; the Capacity by colour skeleton stays as built; the summary's "only" rule and the Capacity by colour caption are left as polish. **Open gaps, none blocking** (collected in `INV-25`, [TECH-DEBT.md](TECH-DEBT.md)): the read-only grid's term/value list, the Sheet's first focus, the line-level error naming its cell, below-cost screen-reader text, "Edit grid for <material>", "Short by less than 0.0001 m", link target size, the Sheet's close X size, the disabled state's timing, the INV-18 focus gap, and 320 px wrapping still to be checked in a browser. The dev database `laravel` has the INV-16 migration applied; its one product "JEBA" has a By colour and size line of 21 cells (the human's own data; agents never seed or reset it).
> - **Added 2026-11-08:** `INV-21` (Material stock per colour) — an idea from the human, decisions recorded as **D-30**; UI card `Approved` and development card `Ready` the same day.
>   Place decided by the human: right after `INV-16`, before `INV-17` (see Item Details). Next free ID is now **INV-27** (INV-22 to INV-25 are tech-debt items, see below; INV-26 is the INV-21 polish idea, D-32).
> - **INV-14 Done** (accepted 2026-11-03; on `PI-DEV`: `7af1a63`; card `432731b`, Technical work `753c611`). Orders are served from the shelf: tracker, Mark delivered, Cancel units; orders no longer cut. It left the open list. **Next (D-26): INV-3's acceptance, then INV-9.**
> - **INV-13 Done** (accepted 2026-11-03 by the human; on `PI-DEV`: `39647ce`; card `f07ef4e`, Technical work `7bf05bb`). Order lines hold colour and size; Search products shows the shelf stock (no "Can produce now", the human's answer). It left the open list. **INV-14 is next.**
> - **D-26 (2026-11-03, human):** `INV-13` then `INV-14` come next, ahead of INV-3's acceptance and `INV-9`. INV-13's development card is approved (`Ready`, 2026-11-03) and its Technical work too (`Planned`, 2026-11-03: 8 steps, INV-13-a … INV-13-h; "Can produce now" left out of the search and the order, the human's answer).
> - **INV-15 Done** (accepted 2026-11-03 by the human; on `PI-DEV`: `967dcf4`, `d876d37`, `7af351d`, `adea45b`; card `a523494`, Technical work `ae2716d`). Its Ticket size was built with it, so `Settings › Labels` exists with Ticket size only; INV-9 adds its label settings there. It left the open list.
> - **INV-5 Done** (accepted 2026-11-02 by the human, who ran the checks himself; on `PI-DEV`: `9672c68`, `9c1b08e`, `6ae913a`, `788c3d2`, `351267e`, `3ac5d2e`, `a6c121d`; card `12496f7`, Technical work `d993ce2`, delivered `41ea604`). It left the open list.
> - **D-25 (2026-11-02, human):** `INV-15` comes next, ahead of INV-3's acceptance and `INV-9`: its development card is written now. Its **Ticket size** part needs INV-9's `Settings › Labels` and waits for it.
> - **INV-4 Done, with INV-12** (accepted 2026-11-02 by the human; on `PI-DEV`: `4ed7e4d`, `0e6fcec`, `f4f9fd8`, `ab5bb22`, `2448e70`, `d8b2ccb`, `a2c2a05`, `5966a39`, `7102486`, `d2bf98f`; card `ccd4fe4`, Technical work `7528910`, delivered `64f463c`). INV-12's New order Client card was built within INV-4 (D-22), so INV-12 is done too. Both left the open list.
> - **D-24 (2026-11-02, human):** `INV-5` comes next, ahead of INV-3's acceptance and `INV-9`, on `PI-DEV`. INV-5 is split in two sharing its UI card: **INV-5** (Progress, Start batch, moves, Put in stock, Undo batch, Production phases; size L, development card `Ready`) and **INV-15** (work tickets, Ticket size, Scan page; size M). The order page keeps its cutting buttons until INV-14.
> - **D-23 (2026-11-02, human):** `INV-3` comes next, ahead of `INV-9`. INV-3's development card is approved (`Ready`, 2026-11-02; size L, kept as one card by the human's choice) and its Technical work too (`Planned`, 2026-11-02: 11 steps, INV-3-a … INV-3-k).
> - **D-22 (2026-11-02, human):** `INV-4` comes next, ahead of `INV-9` and `INV-3`. New order uses `INV-12`'s phone-first Client card instead of INV-4's switch, so `INV-12` is built within INV-4 and leaves the open list. INV-4's development card is approved (`Ready`, 2026-11-02) and its Technical work too (`Planned`, 2026-11-02: 9 steps, INV-4-a … INV-4-i).
> - **INV-8 Done** (accepted 2026-11-01; `9f93175`, `28003cb`, `63513ef`, `4678cad`, `5704050`, `36b34a3`, `3b55319`; docs `da41e1b`), so it left the open list. INV-9 is next.
> - **INV-2 Done** (accepted 2026-10-31; `46af1cc`, `ab313eb`, `4088200`), so it left the open list. The PostgreSQL parity suite was green before the commits (2619 tests). INV-8 is next.
> - **INV-10 done** (`76b1770`; its card `1f854bf`), so it left the open list.
> - **INV-2 Split:** INV-2's card was split into three: **INV-2** (stock, done), **INV-8** (barcodes), and **INV-9** (labels).
> - **Added 2026-11-01:** `INV-12` (Refactor the order), placed after INV-5 and before INV-7. **Split the same day into `INV-12`, `INV-13` and `INV-14`, each with a UI card.** `INV-12`, `INV-13` and `INV-14` are `UI approved` (2026-11-01); `INV-5`'s UI card, reopened because finished products are not tied to an order, was rewritten and is `UI approved` again (2026-11-01). `INV-13`'s card got a one-line wording fix (re-approved 2026-11-01). They wait their turn for building.
> - **Parked idea:** "Barcodes tab polish" (from the INV-8 UX review), planned with INV-9; no ID yet.
> - **INV-3 Done** (accepted 2026-11-06 by the human, who confirmed it after merging `PI-DEV` to `main`; `2575dd0` … `cbdae79` =
>   INV-3-a … INV-3-k, docs `194534a`, `c8c4716`, browser golden path `aeee262`). Restock of finished products: the Restocks page,
>   New restock (colour × size grid, scan or type a barcode), the restock detail and Undo restock; "Restock" on the product page's
>   Sizes & colours card. It left the open list. **INV-9 is next.**
> - **INV-18 Done** (accepted 2026-11-07 by the human **without a click-through**, with the UX defects fixed; one squashed code commit
>   `e069997` covers steps INV-18-a … INV-18-i and the UX fixes; docs `6954983`; UI card and card committed earlier, Technical work
>   `0dc6e74`, ADR-0028). Sizes are one list in Settings, each product picks its own, the category only suggests them, and every size
>   screen follows the product's sizes. It left the open list. **Small gaps, logged, none blocking** (the human's decisions of
>   2026-11-07): (1) a renamed "One size" still reads "One size" in lock sentences ("One size is in use, so other sizes can't be
>   chosen."); (2) "Sizes kept: you changed them." hides when the sizes match the category's; (3) the Sizes phone rows switch at the
>   md breakpoint; (4) a locked size's reason has no touch route (hover and focus only); (5) Cancel and Save in the reference dialog
>   aren't 44 px on phones; (6) not click-tested on the running app at 375 px and in dark mode. **INV-16 is next**, but its Technical
>   work must be replanned by the tech-lead on per-product sizes (ADR-0028) before the build.
> - **Current Order** (D-29, D-30, D-31 carried out; `INV-27` placed by the human 2026-11-11): `INV-27` → `INV-17` → `INV-9` → `INV-7` (`INV-16` done 2026-11-09, `INV-21` done 2026-11-13). Next
>   free ID (2026-11-09): **INV-27** (`INV-26` is the INV-21 polish idea); `INV-21` is "Material stock per colour"; `INV-22` to `INV-25` are tech-debt items; `INV-19` (the stale orders browser test) and `INV-20` (the package manager and lock file, done 2026-11-21) are tech-debt items
>   the tech-lead proposed on 2026-11-07 in [TECH-DEBT.md](TECH-DEBT.md); they don't collide with INV-17 (per-unit QR codes), which keeps
>   its number. INV-11 is the tech-debt item raised in the INV-8 review; INV-15 is the real, done "Work tickets and the Scan page".
> - **Added 2026-11-06:** `INV-17` (Per-unit QR codes) — a new idea from the human: keep batch progress and add progress per unit, with
>   a QR code per unit; a scan moves only that unit. Both modes stay, the user chooses. **UI card draft** (2026-11-06): the human decided the
>   interaction model the same day (see Item Details); [INV-17-per-unit-qr-ui.md](stories/INV-17-per-unit-qr-ui.md) is `UI approved` (2026-11-06); its development card [INV-17-per-unit-qr.md](stories/INV-17-per-unit-qr.md) is `Ready` (approved 2026-11-06).
> - **Added 2026-11-06:** `INV-16` (Material use per size and colour) — a new idea from the human: how much material a size uses
>   may differ (e.g. an L jacket uses more fabric than an M), and "Can produce" should show per colour. This contradicts today's
>   rule that every size and colour of a product shares one composition (see "Colours" and "Sizes" in the costing domain), so it
>   needs the human's decisions and an ADR before any card is drafted. (First logged as "INV-15" on 2026-11-06, before the `PI-DEV`
>   merge revealed that number is taken by the done "Work tickets and Scan" item; renumbered to **INV-16**.) **Decided by the human,
>   2026-11-06:** quantity varies by **both size and colour** (a full grid, not one override shared across colours); the input is a
>   **flat quantity per size/colour combination**, not a multiplier on today's quantity; "per colour" capacity means **colour-specific
>   material stock** (e.g. "Denim 12oz Indigo" would be its own stocked material with its own quantity on hand, not one shared stock
>   sliced by colour).
> - **D-27 (2026-11-06, human):** `INV-16` moves to the front of the queue, ahead of `INV-9` and `INV-7`, in place of being appended
>   after them. The ADR and the tech-lead's agreement on the costing rules are still needed before any UI or development card is drafted.
> - **INV-16 UI approved** (2026-11-06, by the human, after ADR-0027 settled the costing rules): the composition line's
>   "Same for every variant" / "By colour and size" toggle and colour × size grid (a Sheet, pre-filled from the old quantity),
>   capacity shown as guaranteed (headline) and best (secondary, named by colour), cost and margin as ranges. Card
>   [stories/INV-16-material-per-variant-ui.md](stories/INV-16-material-per-variant-ui.md). Its development card is written
>   ([stories/INV-16-material-per-variant.md](stories/INV-16-material-per-variant.md), `Ready`, approved by the human 2026-11-06).
> - **INV-1 Done:** "Colours as fixed values" accepted & merged (`a66f4bf`, `78a4eee`), so it left this backlog.
> - **Added:** `INV-6` (picker-row item) and `INV-7` (Could: bigger tap targets on Settings).
> - **Archive:** Done items leave this file and are recorded in `STATUS.md` and the archive.

---

## 📖 How to Read an Item

### Status Lifecycle
`Idea` ➔ `Draft` *(writing card)* ➔ `Ready` *(approved card)* ➔ `Planned` *(approved tech plan)* ➔ `In progress` ➔ `In review` *(tech-lead gates)* ➔ `Acceptance` *(PO check + click-through)* ➔ `Done` *(committed)*

> [!note] On Hold Items
> A paused item reads: ``On hold` since <date> (was `<status>`)`. Its card's status is set to `On hold`.

### Key Metadata
- **Priority (MoSCoW):** `Must` · `Should` · `Could` · `Won't` *(this time)*
- **Size:** `S` ($\le 1$ day agent work) · `M` · `L` *(needs split)*
- **Card:** Full story cards (story, AC with examples, visual scope, out of scope, questions) live in `docs/stories/<id>-<slug>.md`. This backlog displays the short version.
- **IDs & History:**
  - Everything new since **2026-10-24 (D-20, D-21)** is numbered **INV-n** (including technical items without UI cards). Next free ID: **INV-43** (`INV-33` and `INV-36` are confirmed, see below).
  - `INV-42`: Start production from an order (the human's request of 2026-12-08; ten answers decided by 2026-12-09): a shortcut on each product card of the order page, when the shelf is short, opening **Start batch** pre-filled with the shortfall, in a drop-down with a **One product** mode. **Placed first by the human: `INV-42` → `INV-9` → `INV-7` → `INV-41`.** `Planned`: the [UI card](stories/INV-42-start-production-from-an-order-ui.md) and the [development card](stories/INV-42-start-production-from-an-order.md) were approved 2026-12-09 and the Technical work was approved 2026-12-09; the build is next. **One product** is a new per-unit record with no batch number (one piece, its materials, Put in stock +1), decided 2026-12-09; the card is **L**, kept as one card by the human.
  - `INV-41`: Workshop timezone (`Idea`, no card). Invory keeps one clock (`config('app.timezone')`, UTC) for restocks, scans and the board's day and 48-hour window; a workshop's own timezone would be a setting plus a column. Registered 2026-12-07; not in the current order.
  - `INV-37`: Scan page polish from the INV-34 reviews (see Item Details). Added 2026-11-20 (D-39); `Idea`.
  - `INV-36`: tech-debt item proposed by the tech-lead with the INV-34 delivery (2026-11-20), confirmed by the product-owner and the human (D-39): a move posted while a page's deferred read is still loading can lose the flash that carries its result card or toast. See [TECH-DEBT.md](TECH-DEBT.md).
  - `INV-35`: More detail in the Scan page's scan log / history. Asked for by the human on 2026-11-17 as a separate card after `INV-34`; `Idea`, no card yet.
  - `INV-34`: Fast scanning on by default (the Scan page's switch **Move units as soon as I scan** starts On and also covers tickets and camera links). Added 2026-11-17; development card `Ready` 2026-11-19 (D-38); Technical work approved 2026-11-19; **`Done` 2026-11-20 (`335c49f`, docs `03058c3`)**, after two fix rounds (D-39, D-40).
  - `INV-39`: Order delivery and prices, the first half of the old `INV-38` (split 2026-12-01): the per-order City/Address, the price snapshot, the form prices and the order page price/**Deliver to**. Shares [INV-32's UI card](stories/INV-32-orders-grid-ui.md) (`Approved`, amended 2026-12-02); development card `Done` ([INV-39-order-delivery-and-prices.md](stories/INV-39-order-delivery-and-prices.md)); **`Done` 2026-12-02 (a `3fd791b`, b `5bc2087`, c `78746e8`, d `69e95b6`, e `e093725`, fix `7288f51`; UI card `3d170f6`; accepted after the click-through; the b stale-marker race and the seven UX findings closed)**; it left the open list.
  - `INV-38`: Wider Orders grid, the second half (trimmed 2026-12-01): the eleven columns, pinned scroll, Date/Status sorting, phone card, states and browser; the City/Address/Total price data from `INV-39` and the status pill/filters from `INV-32`. Shares [INV-32's UI card](stories/INV-32-orders-grid-ui.md) (`Approved`, amended 2026-12-03); development card `Done` ([INV-38-wider-orders-grid.md](stories/INV-38-wider-orders-grid.md)); **`Done` 2026-12-04 (a `36b7e6d`, b `cc6471b`, c `e79d129`, d `753a2c9`, fix `7ac623a`; docs `146a8f5`, `c4b2c14`, `b1bfb25`, `d502452`; accepted after the click-through; the loading focus/scroll, coarse 44, growing Total and sr-only Empty fixed; accepted notes: pagination loading, status-desc Sort select, 12-digit PG visual gap)**; it left the open list.
  - `INV-32`: Order status (the 13 labels, default Confirmé, grid/Edit order/header/filter) and the shared Orders-grid UI; the wider grid is `INV-38`. Added 2026-11-15; UI card `Approved` 2026-11-30 ([INV-32-orders-grid-ui.md](stories/INV-32-orders-grid-ui.md)); **`Done` 2026-12-01 (a `d73039a`, b `a1611ec`, c `8b404fc`, d `7c637b0`, e `a6f3ba9`, f `54593a2`, g `d188af6`, h `9b4c910`, fix `988c166`; docs `e7ca536`)**; it left the open list.
  - `INV-33`: minor tech-debt clean-up proposed by the tech-lead with the INV-17 delivery (2026-11-15): the fast-scan post repeats
    the confirm's post because the confirm's post has no flash callback or `recent` error kind; a fast-mode confirm's extra line is
    appended to `note` instead of its own prop; two lock files both had to change for one package (INV-20). Confirmed by the
    product-owner 2026-11-16, no objection. See [TECH-DEBT.md](TECH-DEBT.md).
  - `INV-31`: Every move joins its start's batch — **Done** 2026-11-14 (`88ad89a`, `0cc198a`, `2a7da95`, `eb40a9f`; `composer
    test:pgsql` and the dev-database migration still owed, Docker was down). Carved out of `INV-17` (steps a–d of its Technical work), because it changes how
    every move on Progress behaves app-wide, with or without a QR code. Built and accepted first. Added 2026-11-13 (D-36); development
    card approved 2026-11-13, Technical work approved 2026-11-14 (`Planned`); points at `INV-17`'s approved UI card rather than one of
    its own.
  - `INV-29`, `INV-30`: tech-debt items proposed by the tech-lead with the INV-21 delivery on 2026-11-13, outside the order. `INV-29`: small duplications left by INV-21 (two copies of the colour rows, local copies of two Restock helpers, a sentence written twice, an alias method). `INV-30`: the "colour not on this material" case of a return is rewritten after the domain call, and the Restock sheet could load lazily. The tech-lead proposed them as INV-28 and INV-29; `INV-28` was already the designer's leftovers, so they moved up one and two. See [TECH-DEBT.md](TECH-DEBT.md).
  - `INV-27`: TV link and access (split from the original Live production card 2026-12-04): the private TV link, the **Open on TV** dialog, the look, lifecycle, revocation and public access. Added 2026-11-11; UI card `Approved`, amended 2026-12-07 (board header **Live production**, no workshop name, former-member metadata); development card `Done` 2026-12-07 ([INV-27-live-production.md](stories/INV-27-live-production.md)) — a `1fb7ed8`, b `136a445`, c `073820b`, d `e5b5900`, e `c147238`, fix `f3cfcc8`; docs `6e3b549`, `89abdce`, `4b3a9b7`; accepted after the click-through; the fix closed the five UX should-fixes and the former-member/pgsql notes. The board half is `INV-40` (Done). Accepted notes: two **Close** names later, browser clean-context internals, clipboard text not read, shell empty until INV-40, ship together. It left the open list.
  - `INV-40`: Live production board (split from the original INV-27, 2026-12-04): the board page the link opens, batches by phase, new/waiting orders, 15 s refresh, states, TV/phone/accessibility; no workshop name, no hand-set Order status, the client's own city, no Source. UI card `Approved`, amended 2026-12-08; development card `Done` 2026-12-08 ([INV-40-live-production-board.md](stories/INV-40-live-production-board.md)) — a `ef720fd`, b/c `ad7d51a`, d/e/f `671b3f9`, g `52c42a7`; docs `50cbc28`; test fixes `2b3de13`, `7e81301`; accepted after the click-through; the designer's re-review PASS closed the whole-card tint/outline and the 1,059 px busy state.
  - `INV-22`, `INV-23`, `INV-24`: tech-debt items proposed by the tech-lead on 2026-11-08, outside the order (list load time on a throttled host; the mirrored tie-break and the cells read twice; `ProductionCutMaterialFactory` and `unit_id` under strict models). `INV-25`: the polish and gaps collected from INV-16's UX review (2026-11-09). See [TECH-DEBT.md](TECH-DEBT.md).
  - `INV-21`: Material stock per colour (stock and cost per colour for materials such as fabric). Added 2026-11-08 (D-30); UI card `Approved` 2026-11-08; development card `Ready` (approved 2026-11-08); **`Done` 2026-11-13 (`3393a0b`)**.
  - `INV-18`: Sizes chosen per product, managed in Settings (done 2026-11-07, `e069997`).
  - `INV-19`, `INV-20`: tech-debt items proposed by the tech-lead on 2026-11-07 (the stale orders browser test; one package manager and lock file). **`INV-19` done 2026-11-30 (`704a2d1`); `INV-20` done 2026-11-30 (`300f08f`, `43e3e00`).** See [TECH-DEBT.md](TECH-DEBT.md).
  - `INV-17`: Per-unit QR codes, moving units one by one besides whole batches. Added 2026-11-06 (D-28), placed after `INV-16` and before `INV-9`. UI card `Approved` 2026-11-06, development card `Ready` 2026-11-06, split with `INV-31` on 2026-11-13 (D-36); Technical work for steps e–p approved 2026-11-14 (`Planned`); **`Done` 2026-11-16 (`7faa6bb`, `aff6d03`)** (see Item Details).
  - `INV-15`: Work tickets and Scan, split from INV-5 on 2026-11-02 (D-24); shares INV-5's UI card (done 2026-11-03).
  - `INV-1` to `INV-5`: Variant rework items (`INV-1`, `INV-2`, `INV-3`, `INV-4` and `INV-5` are all done).
  - `INV-6`: Picker-row swatch edge item.
  - `INV-7`: Settings tap targets.
  - `INV-2`: Stock per colour and size (done, `46af1cc`, `ab313eb`, `4088200`).
  - `INV-3`: Restock of finished products (done 2026-11-06, `2575dd0` … `cbdae79`, `aeee262`).
  - `INV-8` & `INV-9`: Barcodes (done, `9f93175` … `3b55319`) and labels (split from INV-2 on 2026-10-31).
  - `INV-10`: PostgreSQL test fix (done, `76b1770`).
  - `INV-11`: Small barcode clean-ups from the INV-8 review (MINOR tech debt, in [TECH-DEBT.md](TECH-DEBT.md); proposed for when barcodes are next touched, INV-9).
  - `INV-12`, `INV-13`, `INV-14`: Refactor the order (client first · product search with stock · order tracker and no cutting on orders). Added 2026-11-01 as `INV-12`, split into three the same day.
  - `INV-16`: Material use per colour and size, and "Can produce" per colour (done 2026-11-09, `e01b2ea`). Added 2026-11-06 (first as "INV-15", renumbered once the `PI-DEV` merge showed that number taken).
  - Old `S-` and `F-` IDs are retained and never reused (last story ID: `S-74`).
  - Technical items register: See [TECH-DEBT.md](TECH-DEBT.md).

---

## ⚡ Active Focus — Colour × Size Variants (D-20, D-21)

> [!warning] Card Flow Paused (2026-10-24)
> Every `S-` item below is **On hold**. Nothing is dropped: when work resumes, each item will be checked against the new variant model before returning to its prior status.

### Execution Plan & Order
1. **INV-1** (Colours) — `#done` *(Accepted 2026-10-31)*
2. **INV-2** (Stock per colour and size) — `#done` *(Accepted 2026-10-31)*
3. **INV-8** (Barcodes) — `#done` *(Accepted 2026-11-01)*
4. **INV-4** (Clients, with INV-12's Client card) — `#done` *(Accepted 2026-11-02)*
5. **INV-5** (Production for the shelf: Progress) — `#done` *(Accepted 2026-11-02)*
6. **INV-15** (Work tickets and the Scan page) — `#done` *(Accepted 2026-11-03)*
7. **INV-13** (Search products, order lines per colour and size) — `#done` *(Accepted 2026-11-03)*
8. **INV-14** (Order tracker, served from the shelf) — `#done` *(Accepted 2026-11-03)*
9. **INV-3** (Restock of finished products) — `#done` *(Accepted 2026-11-06)*
10. **INV-18** (Sizes chosen per product, managed in Settings) — `#done` *(Accepted 2026-11-07, `e069997`)*
11. **INV-16** (Material use per colour and size) — `#done` *(Accepted 2026-11-09, `e01b2ea`, without a click-through)*
12. **INV-21** (Material stock per colour) — `#done` *(Accepted 2026-11-13, `3393a0b`; PostgreSQL parity run and dev-database migration still owed)*
13. **INV-31** (Every move joins its start's batch) — `#done` *(Accepted 2026-11-14, `88ad89a` · `0cc198a` · `2a7da95` · `eb40a9f`; PostgreSQL parity run and dev-database migration still owed)*
14. **INV-17** (Per-unit QR codes) — `#done` *(Accepted 2026-11-16, `7faa6bb` · `aff6d03`; PostgreSQL parity run green, dev-database migrated)*
15. **INV-34** (Fast scanning on by default) — `#done` *(Accepted 2026-11-20, `335c49f`, docs `03058c3`; the red `types:check` was fixed by INV-20, 2026-11-30)*
16. **Next Sequence (D-41, split 2026-12-01):** `INV-9` ➔ `INV-7` (`INV-40` done 2026-12-08; `INV-39` done 2026-12-02; `INV-38` done 2026-12-04; `INV-27` done 2026-12-07)
8. **Card Structure:** Each feature receives a UI card first (`INV-n-<slug>-ui.md`), followed by a development card (`INV-n-<slug>.md`).
9. **Shared UI Cards:** `INV-2`, `INV-8`, and `INV-9` share the same UI card but are accepted individually; so do `INV-5` and `INV-15`.
10. **Phase 7 Tech Allowance:** `F-43` · `F-46` · `F-52` · `F-53`

### Open Backlog Table

| ID         | What it brings                                               | Type    | Status                        | Priority / Size    |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------- | ------------------ |
| **INV-37** | Scan page polish from the INV-34 reviews (place proposed)    | Feature | `Idea`                        | Could / S          |
| **INV-40** | Live production board: batches, new/waiting orders, TV       | Feature | `Done` 2026-12-08             | Should / M         |
| **INV-42** | Start production from an order when the shelf is short       | Feature | `Planned`                     | Should / L         |
| **INV-9**  | Print barcode labels                                         | Feature | `Ready`                       | Must / M           |
| **INV-7**  | Bigger tap targets on Settings pages                         | Feature | `Idea`                        | Could / S–M        |
| **INV-35** | More detail in the scan log / history on the Scan page       | Feature | `Idea`                        | Could / S–M        |
| **INV-26** | INV-21 polish: five small touches left out of INV-21         | Feature | `Idea`                        | Could / S          |
| **INV-28** | INV-21 review leftovers: small fixes and browser checks      | Feature | `Idea`                        | Could / S          |
| **INV-41** | Workshop timezone for the daily figures                      | Feature | `Idea`                        | Could / S–M        |

> [!note] Technical Note on INV-6
> **INV-6** (picker-row swatch edge) joins a phase's tech allowance when proposed by the tech lead. It does not block the feature sequence above.

---

### Item Details

#### `INV-42` · Start production from an order when the shelf is short
- **Type:** Feature | **Priority:** Should (the human's own request) | **Size:** L, kept as one card by the human's choice on 2026-12-09 (no split; the tech-lead may slice the build into steps; the product-owner flags the per-unit record as the larger half) | **Status:** `Planned` (Technical work approved 2026-12-09; the build is next)
- **Cards:** [UI card](stories/INV-42-start-production-from-an-order-ui.md) (`Approved`, 2026-12-09) · [development card](stories/INV-42-start-production-from-an-order.md) (`Planned`, Technical work approved 2026-12-09; the build is next).
- **The request, from the human (2026-12-08):** "i want to create a card that will able the user to create a progress from and order like if the ordered product color doesn't exists we can give to the user the ability to create a progress to start cutting that product"
- **What it brings:** a production drop-down on each product card of the order page, beside **Mark delivered**, shown when the shelf can't cover every unit that is To deliver. It has two modes:
  - **Start a batch:** the existing **Start batch** window, pre-filled with that product, its ordered colours and the shortfall per size (`To deliver − On the shelf now`, never below 0), editable. Shortcut only: the batch is not tied to the order, production stays for the shelf, and **Mark delivered** serves the order from that shelf (INV-14 holds).
  - **One product:** **one physical unit (1 piece)** of a chosen colour and size, as a **new per-unit production record with no batch number**. It takes the materials for 1 unit and refuses when they are short; it follows the workshop's phases and **Put in stock** adds 1 unit to the finished stock (a restock of 1, like a batch's Put in stock). Like the batch mode, it is a shortcut from the order, not tied to it.
- **Decided by the human (2026-12-08, the six shortcut answers):**
  1. **Shortcut only**, not a linked batch: no reservation, and no automatic delivery when a batch finishes.
  2. **On each product card** of the order page, next to **Mark delivered**; one product at a time (no whole-order button, no action on the Orders list).
  3. **Pre-fill the shortfall** per colour and size: To deliver − On the shelf now, never below 0; the owner can change it before starting.
  4. **"The colour doesn't exist" means a product colour short on stock.** No change to the product or order rules; a colour the product isn't made in can't be ordered today and stays out of scope.
  5. **Only units To deliver:** a partly delivered order covers what is left; a fully delivered or fully cancelled order shows no action; delivered and cancelled units never count.
  6. **Place: first**, ahead of `INV-9`: `INV-42` → `INV-9` → `INV-7` → `INV-41`.
- **New request, from the human (2026-12-08):** "i want to add the part where i can choose to to not start a batch but i choose to flow the progress of one product throw each phase until reach the stock we can add drop down in the button to choose between a batch or a single product"
- **Decided by the human (2026-12-09, the four follow-ups):**
  1. **One product = one physical unit (1 piece).**
  2. **A new per-unit production record, with no batch number** — not a batch of 1. It needs new rules for Progress, the Live board, undo, scan and stock; the card is sized **L**.
  3. **It takes the materials for 1 unit** and refuses when they are short; **Put in stock adds 1 unit** to the finished stock.
  4. **The drop-down lives only on the new product-card button of the order page, inside `INV-42`.** Progress's **Start batch** stays as today; a general per-unit start from Progress is a later card.
- **Scope boundary:** the per-unit record is created **only from the order page's product card** in this card. Progress shows it and lets the team follow it (see the UI card), but Progress's **Start batch** does not gain a One product mode.
- **Today:** the order page shows each product's table Colour · size · To deliver · Delivered · Cancelled · Total · **On the shelf now**, with **Mark delivered** (disabled when the shelf covers nothing, "Nothing on the shelf covers this order yet. Units arrive from Progress or a restock."), **Cancel units** and "⋯". No order screen links to Progress. **Start batch** opens only from Progress (the header and each product card). With 20 units of Denim Jacket · Indigo M to deliver and 0 on the shelf, the owner opens Progress, picks the product, finds Indigo M and types 20 again. An open line's colour is always one of the product's colours (INV-13's colour lock), so "the colour doesn't exist" can mean it has no shelf stock, or the product isn't made in that colour at all (no order can hold that today).
- **Recorded decisions it touches:** INV-14 (2026-11-01): the shelf is checked, never held; no reservation, no **Make more** link to Progress, and Progress shows no order data. The parked "Waiting in open orders" column on Progress and the VISION item "Setting stock aside for orders not yet cut" are the linked alternatives.
- **Settled in the UI card (2026-12-09):** **One product** opens on the first short row and offers only the short rows; the piece has no unit label, ticket, QR code or Scan lookup; **See it on Progress** (or **See them on Progress**) is the way back; the order card shows nothing while a batch or a piece exists.
- **Place (decided by the human, 2026-12-08):** first, before `INV-9`: `INV-42` → `INV-9` → `INV-7` → `INV-41`.

#### `INV-37` · Scan page polish from the INV-34 reviews
- **Type:** Feature | **Priority:** Could | **Size:** S | **Status:** `Idea` (D-39: to be written now that `INV-34` is accepted; proposed place after `INV-38`, the human places it; it changes a screen, so it needs a UI card first)
- **Items collected from the reviews of 2026-11-20:**
  - The toast and the result card on a small phone: if the bottom toast covers "Wrong batch?" on a real phone, show this page's toast at the top (only if the human's phone check finds it).
  - The amber "just moved" warning of the confirm is read by screen readers: make it part of the dialog's description.
  - The "Wrong batch?" link after a join names a batch that no longer exists; proposed: "Wrong batch? Move its 7 units back out of B-0155 on Progress › Finishing."
  - Less live-region chatter when the switch changes: keep the status sentence, keep the "Ready" line out of the live region.
  - The On help sentence over-promises; proposed: "On: a ticket or a unit label moves at once, with no confirm, unless it was moved in the last 2 minutes. Remembered on this device." The human approves the new sentence inside the card.
  - After **Not now** on a phone the keyboard can open over the camera.
  - The success card's time reads at about 4.4:1 in light mode; the confirm's amber warning is hard-coded.
  - **Added 2026-11-20 (D-40, UX review of the delivery):**
    - A move confirmed from the just-moved confirm shows the same result card, with "Wrong batch?" / "Wrong unit?" and **See the restock**, not only the toast. **The human said yes** (D-40); placed here and not in the `INV-34` fix round, since the "inside INV-34" question named items 1 and 2 only. It changes the Off path too.
    - A second scan waiting its turn gives a sign, for example "1 scan waiting".
    - "Check Your scans today." in the "may have moved" card links to the list.
    - A scan already looked up when the switch is turned Off still moves, while scans still queued ask first; accepted as built, written down here only if the human wants it as a sentence.
    - With the switch Off, the just-moved confirm keeps its first focus on the move button, as INV-17 has it, so a scanner's Enter can still press it (the human left this as built, D-40).
    - The confirm's close X sits top right and a long title could run under it.
- **Release-notes line (item 13, no card):** "Scanning now moves units at once on every device. Turn it Off on the Scan page to be asked first."

#### `INV-9` · Print barcode labels
- **Type:** Feature | **Priority:** Must | **Size:** M | **Status:** `Ready`
- **Cards:** [Development Card](stories/INV-9-labels.md) · [UI Card](stories/INV-2-product-sizes-colours-barcodes-ui.md) *(shared)*
- **Details:** 
  - Adds "Print label" & "Print labels · Indigo" to Barcodes tab.
  - Supports $50 \times 30\text{ mm}$ labels or A4 sheets of 24.
  - Adds `Settings › Labels`. Runs after `INV-8`.
  - *Since INV-15 (2026-11-03):* `Settings › Labels` already exists with **Ticket size** only (table `workshop_label_settings`). INV-9 adds its label size and the selling price to that page and row, and widens its line "How your work tickets print.".

#### `INV-12` · `INV-13` · `INV-14` · Refactor the order
- **Type:** Feature | **Priority:** Must | **Size:** L, split on 2026-11-01 into three, one UI card each | **Status:** `INV-12`, `INV-13` and `INV-14` all `UI approved` (2026-11-01; `INV-14` was redrawn the same day for the shelf model). Building waits for its turn after `INV-5`.
- **Cards:** [INV-12 UI card: client first](stories/INV-12-client-first-ui.md) · [INV-13 UI card: product search with stock](stories/INV-13-order-products-ui.md) · [INV-14 UI card: order tracker, covered from the shelf](stories/INV-14-order-tracker-ui.md) · design spec [INV-12-refactor-the-order](design/specs/INV-12-refactor-the-order.md) · [INV-13 development card](stories/INV-13-order-products.md) (`Ready`, 2026-11-03).
- **The split (own order, each validated on its own):**
  - `INV-12` · client first on New order (point 1). **Built within `INV-4` (D-22) and done with it, 2026-11-02.**
  - `INV-13` · product search with stock per colour and size, and order lines per colour and size (point 2). **Done 2026-11-03** (`39647ce`).
    - **Answers on the development card (human, 2026-11-03, all the recommended options):** until INV-14 the order page's stages and buttons work per colour and size; Edit order's floor keeps today's "already in cutting, ready to ship or shipped" (INV-14 rewords it); a colour with units on open orders (not shipped) can't be removed from its product; orders recorded before read as the product's first colour; INV-13 is built on `PI-DEV`.
  - `INV-14` · order tracker (To deliver · Delivered · Cancelled), Mark delivered taking units off the finished stock, Cancel units, no production on orders (points 3 and 4). **Done 2026-11-03** (`7af1a63`). Needs `INV-13` and a redrawn `INV-5` (Progress makes products for the shelf, so cutting has somewhere to go).
    - **Answers on the development card (human, 2026-11-03):** Ready-to-ship units of old orders go on the shelf as one restock (Reference "Orders") and become To deliver; Shipped becomes Delivered; kept as one card (L); "Denim Jacket can't be removed: 5 units are delivered or cancelled."; Edit product keeps INV-13's sentence, counting units To deliver.
- **Decision of 2026-11-01 (human, on Q1–Q10):** order lines are a colour × size grid, built before `INV-13`; "Not started" and "Delivered" are the words; the client is phone first; cancel only what is not delivered, no undo, no stock effect. **Also:** a finished product is not tied to an order. Progress makes products **for the shelf**; an order is covered from the finished stock (the shelf is checked, never set aside). This changes `INV-5`, see below.
  - **Answers on the model (human, 2026-11-01):** (1) the shelf is checked, never held: no reservation, "On the shelf now" shown beside each colour × size, Mark delivered takes units off the finished stock up to what the shelf holds, its move back returns them, Cancel changes no stock. (2) An order counts **To deliver · Delivered · Cancelled · Total**; its status is Not started · In progress (partly delivered) · Delivered · Cancelled; the list filter is Open orders · Delivered · Cancelled · All orders. (3) Deleting an order is always allowed (no refusal); the confirm adds a sentence when units were delivered. (4) `INV-5`'s UI card is reopened (see `INV-5`).
  - **Answers on Progress and the order (human, 2026-11-01, all the recommended options):** Put in stock writes a restock (Reference = the batch number, Note "From production"), undoable in Restocks, and an undone restock doesn't bring the batch back; a scan can finish a batch; Undo batch only while In cutting; no order data on Progress (a "Waiting in open orders" column could be a later card); part of a batch can be put in stock; INV-13's line now reads "(M is out of stock, so those units wait for the shelf)"; and the defaults: "In stock" in the search and "On the shelf now" on the order page and Progress, no delivery history, no "Make more" link, one number for batch and ticket, Start batch only on Progress and its product cards, and the two new Edit product locks (a colour or a category with units in production).
  - **Order of work (D-23, INV-4 and INV-12 done 2026-11-02):** `INV-3` → `INV-9` → `INV-5` (UI card rewritten and validated again on 2026-11-01; development card next) → `INV-13` → `INV-14`. The order lines per colour and size are built before `INV-13`; the tech-lead says in which card. Existing orders with units in cutting, ready to ship or shipped need a mapping (Shipped → Delivered, the rest → To deliver); materials already taken by cuts on orders belong to no batch. The tech-lead says how to treat them.
- **The request, in four points:**
  1. **Client first.** New order starts with the client and all the information we need, like the client card. New order shows the client form. The phone number is unique per client, so each new order creates the client if it doesn't exist yet (match on phone).
  2. **Products to order.** A good search that finds products and shows, per colour (and size), whether each is in stock or not.
  3. **No cutting on orders.** Remove the cutting phase and everything related to it from orders. Cutting stays only on the Progress page.
  4. **Order tracker.** Remove the boxes that track the production phases on the order. Replace them with a tracker for the order itself: units delivered, in progress, cancelled and ready to ship, plus the total, with details per colour and size.
- **Links:**
  - `INV-4` (Clients): builds on it. INV-4 stays as approved and ships first; its client form and unique phone number are the base of point 1, and it already adds "Existing client · New client" to New order.
  - `INV-5` (Progress page): cutting and the production phases move there (points 3 and 4). INV-5's open discussion, counting order lines per colour and size, decides how the order's lines hold colours, so it must be settled before this item; points 2 and 4 depend on it.
  - `S-65` (closing orders, on hold): the tracker's "delivered" and the "Ready to close" step must agree. Check S-65 against this item before it resumes.
  - `S-68` (order screen tap targets, on hold): the new order screens must meet the 44 px tap targets, so S-68 is folded in or re-checked when this item is carded.
  - `INV-3` (Restock): the stock shown in the product search (point 2) is the finished stock that INV-3 and INV-2 maintain.
- **Today's cutting rules** (cut materials from stock, "Move back to To start", the delete refusal) are business rules; removing them from orders is a rule change the human decides when the card is written. The delete refusal keeps its meaning, reworded for In progress and Ready to ship (`INV-14`).
- **Other cards to re-check:** `S-65` (close a delivered order) and `S-57` (cancel an order) talk about "shipped" and cutting; both need rewording against the tracker before they resume. `S-68` is met by `INV-13` and `INV-14` (44 px on a phone).

#### `INV-6` · Picker row swatch edge
- **Type:** Tech | **Status:** `Idea`
- **Details:** Fixes contrast ratio on hovered/active rows in light/dark mode (currently ~2.8:1, target 3:1). Join phase tech allowance when proposed by tech-lead.

#### `INV-7` · Bigger tap targets on Settings pages
- **Type:** Feature | **Priority:** Could | **Size:** S–M | **Status:** `Idea`
- **Details:** Increases button/field heights on phone/tablet from 32-36 px to 44 px. Related to `S-68` (order screen tap targets). Runs after `INV-14`.

#### `INV-21` · Material stock per colour
- **Type:** Feature | **Priority:** Must | **Size:** XL (sized by the tech-lead 2026-11-09: complex, 19 commits; the card said L) | **Status:** `Done` (accepted by the human 2026-11-13; code `3393a0b`, docs `f8155da`). This entry stays until the next clean-up, then moves to the archive. **Open items:** `composer test:pgsql` and `php artisan migrate` on the dev database, both owed once Docker is up.
- **Place in the order (decided by the human, 2026-11-08):** right after `INV-16`, before `INV-17`: `INV-16` → `INV-21` → `INV-17` → `INV-9` → `INV-7`. `INV-16` is done (2026-11-09), so this is one contained change on top of it.
- **What it brings:** a material can be set to **stock per colour**: its quantity on hand is kept for each colour (Indigo 250 m, Black 40 m), instead of the workshop making one material per colour ("Denim 12oz Indigo", "Denim 12oz Black") as it does today. A product's colour then uses the stock of the same colour of the material. Materials that don't vary by colour (buttons, thread) stay as they are.
- **Decided by the human (2026-11-08, D-30):**
  1. A material has a setting the user chooses: **stock per colour**, or **default** (as today: one stock for all colours). Buttons, thread and the like stay one material on the default setting; fabric and the like can be set to per colour.
  2. The colours of a per-colour material come from the system's colour list (`Settings › Colours`). A product's colour is matched to the material's colour **by the colour itself**, not by its name.
  3. **No merging** of existing materials such as "Denim 12oz Indigo" and "Denim 12oz Black": the user fixes those by hand, for now.
  4. **Unit cost can differ per colour**, with a second setting: cost the same for all colours, or cost per colour.
  5. **Restocking changes:** restocking a per-colour material records quantities per colour.
  6. **A clean, simple screen shows how much of each material is in stock per colour.**
- **Consequences for `INV-16` (nothing is reopened):** the colour × size grid, the quantity-mode choice, the guaranteed / best wording, the cost range and the size lock all stay as designed. What changes is where stock and cost are read: "Can produce" for a variant uses the stock (and cost) of the variant's own colour; Start batch takes from, and Undo batch returns to, that colour's stock; the cut records keep an amount per material and colour. Today's way of making a line "only for Indigo" (cells only under Indigo) keeps working for materials on the default setting.
- **Also touched (for the tech-lead to size):** restock, Add and Edit material, the stock history check, the dashboard and the Inventory value, the material screens and "Used in". About 17 app files, 21 frontend files and 37 test files mention the quantity on hand today. A change to the business rules in the costing domain (ADR-0027 §2 and a new ADR) must be agreed and written by the tech-lead before any card.
- **Answered by the human (2026-11-08, all the recommended options; all twelve questions are settled):**
  7. **The two settings:** cost per colour is offered only when stock per colour is on; the cost setting is hidden for default materials.
  8. **Switching to stock per colour on a material that has stock:** the user picks the colour in the same step; the other colours start at 0.
  9. **Switching back to default:** allowed with a confirmation that names the sum ("Indigo 250 m + Black 40 m become one stock of 290 m"). For the cost setting, switching to "same for all colours" asks which colour's cost to keep.
  10. **A product colour the material doesn't have:** the variant shows 0 can produce, limited by "Denim 12oz — no Black stock", with "Add Black to this material" (the colour starts at 0).
  11. **The material's free-text "Colour" field:** kept as a plain description; ignored or hidden for per-colour materials.
  12. **Restock:** one receipt can cover several colours: a quantity per colour, a price per colour when cost is per colour, one reference and one date.
  13. **Reorder level:** one level per material, applied to each colour; the material is "Low" when any colour is at or under it, and the screen names the colour.
- **Decided by the human (2026-11-08), the last four, all the recommended options:**
  14. A per-colour material on a "same for every variant" line: each variant takes from its own colour's stock, matched by colour.
  15. A colour can be removed from a material only while its stock is 0 and it has no history; otherwise it stays.
  16. Inventory value with per-colour cost: the sum over colours of quantity × that colour's cost.
  17. No hint for look-alike materials such as "Denim 12oz Indigo" and "Denim 12oz Black"; the user fixes them by hand.
- **Decided by the human (2026-11-08), on the UI card, all the recommended options:**
  18. A per-colour material's status: **Low stock** when any colour is at or under the reorder level (0 counts); **Out of stock** only when every colour is at 0. The dashboard's "Needs restock" counts materials and names the colours.
  19. A colour added to a cost-per-colour material needs its unit cost typed when it is added (on the form and in "Add Light wash to Denim 12oz"); no price is guessed.
  20. On a per-colour restock the "use this price as the new unit cost" checkbox stays checked by default, as today (it changes only colours that received a quantity).
- **UI card `Approved` (2026-11-08, validated by the human):** [UI card](stories/INV-21-material-stock-per-colour-ui.md) · design spec [INV-21-material-stock-per-colour](design/specs/INV-21-material-stock-per-colour.md) · boards `Inv21Stock`, `Inv21Restock`, `Inv21MaterialForm`, `Inv21Readers`, `Inv21Phone` (Invory App UI canvas). **Development card `Ready` (approved by the human 2026-11-08):** [Development card](stories/INV-21-material-stock-per-colour.md) (19 criteria in build order; size XL after the tech-lead's sizing, kept as one card by the human's choice). **Next:** the tech-lead's sizing, the new ADR and the costing-domain rules, then its Technical work, when its turn comes (after `INV-16`). Nothing is built before that. Its wording replaces some of INV-16's (bottleneck sentence, Start batch shortfall, the grid sheet's muted line, "Varies"); INV-16's cards stay as approved.
- **Decided by the human (2026-11-09, D-32), on the tech-lead's eight questions, all the recommended options:** (1) "View by colour" shows a range per colour ("Indigo 103–142 units · Black 16–22 units"); (2) the suggestion example reads "20 units, in Black"; (3) a per-colour material with no reorder level is never Low, and is Out only when every colour is at 0; (4) a colour a cost-per-colour material lacks has no cost, and its variants are left out of the product's cost and margin ranges; (5) a Start batch in several colours on a product with only "Same for every variant" lines but a per-colour material reads like a mixed grid ("… Restock them first, or lower the units."); (6) switching is logged as "Split by colour" and "Joined into one stock"; (7) Undo batch gives nothing back to a colour the material no longer has ("Light wash not on this material, not returned"); (8) four small touches of the UI card are left out and logged as `INV-26`. **The criteria AC-5, AC-11, AC-12, AC-14, AC-15 and AC-17 were edited for this and need the human's re-approval.** The approved UI card's line 192 ("or a product with no By colour and size line, keeps 'You can cut at most N now'") is narrowed by (5): that sentence now holds only when no material of the product is per colour.
- **Still to do:** the human's re-approval of the six edited criteria, then the human's approval of the Technical work (the tech-lead applies D-32 to it first).

#### `INV-26` · INV-21 polish: five small touches left out of INV-21
- **Type:** Feature | **Priority:** Could | **Size:** S | **Status:** `Idea` (no card yet; the human decided on 2026-11-09, D-32, to leave the first four out of INV-21; they are drawn in the approved [INV-21 UI card](stories/INV-21-material-stock-per-colour-ui.md). The fifth was added on 2026-11-13, D-34, in the acceptance review)
- **What it brings:** (1) the material search on Add and Edit product shows "290 m in 2 colours" for a per-colour material; (2) the note under a composition line when the product has a colour the material lacks ("Denim 12oz has no Light wash stock yet. Add Light wash"); (3) the muted line in INV-16's grid sheet; (4) "Stock per colour" under the material's name; (5) the Undo batch window explains its two labels "Deleted, not returned" and "Unit changed, not returned" (today they show with no sentence saying why nothing came back). The product page already shows the same warning and link, so nothing is blocked without them. Order: after `INV-21`; the human places it.

#### `INV-28` · INV-21 review leftovers: small fixes and browser checks
- **Type:** Feature | **Priority:** Could | **Size:** S | **Status:** `Idea` (no card yet; collected on 2026-11-13, D-34, from the designer's review of the delivered INV-21; the human chose to keep these out of the INV-21 acceptance)
- **What it brings:** (1) **Check in a browser:** the composition table, dark mode and the phone width (375 px) of INV-21 have not been seen on screen yet. (2) **Find colour with no match** shows nothing; it should say `No colour named "teal".` (3) After **Switch to one stock**, the quantity field is read-only with no reason on screen; say why. (4) The Stock by colour buttons say "Restock" (accessible name "Restock Black"); make the visible text match the name. (5) A dashboard "Needs restock" row's second line reads "290 m · reorder at 100 m"; for a per-colour material it should say "each colour", as the other screens do. (6) The **Add colour** window: the cost field shifts the layout when it appears, and the field that takes focus on opening brings up the phone keyboard; neither should happen. (7) The focus ring of the radio cards has a contrast of 2.7:1 (the target is 3:1); it is the same card everywhere in the app, so the tech-lead decides whether this becomes a tech-debt item. (8) The one-stock **Restock** overflow message reads "The stock would exceed 9999999999.9999." with no separators, while the per-colour screens write "9,999,999,999.9999"; make it match (decided 2026-11-13, D-35). (9) A colour at 0 on the material reads "Denim 12oz has no Black in stock, so Black, size XL can't be made." with no extra reorder-level sentence. (10) The Products list, when only some colours lack a cost, keeps the range of the costed colours (the product page does the same, decided D-35). (11) On a phone, the list card's label reads "Needs restock: Black". (12) The failure toast gets a **Try again** action. (13) The "No unit cost yet" sentence: its size and its full stop. (14) The **Add colour** window: focus jumps when the cost field appears. (15) The list markup: the **2 colours** button points (aria-controls) at a list that doesn't exist while the panel is closed. Order: after `INV-21`; the human places it.

#### `INV-32` · Order status (the wider grid is `INV-38`)

- **Type:** Feature | **Priority:** Should (the human's own request) | **Size:** M; the human split the build: `INV-32` is the order status, then `INV-39` (delivery and prices) and `INV-38` (the wider grid) on 2026-12-01 | **Status:** `Done` (accepted by the human 2026-12-01 after the click-through; no click-through defects; the acceptance fix round `988c166` closed S1–S4; code a `d73039a`, b `a1611ec`, c `8b404fc`, d `7c637b0`, e `a6f3ba9`, f `54593a2`, g `d188af6`, h `9b4c910`; docs `e7ca536`)
- **Place in the order (D-41, split 2026-11-30):** Done 2026-12-01. **`INV-39` → `INV-38` → `INV-27` → `INV-9` → `INV-7`** now follows.
- **Cards:** [UI card](stories/INV-32-orders-grid-ui.md) (`Approved`, amended 2026-12-02) · [development card](stories/INV-32-order-status.md) (`Done`) · design [INV-32-orders-grid](design/specs/INV-32-orders-grid.md) (eight ASCII boards; the canvas was unavailable).
- **The request, from the human (2026-11-15):** "let's create a card improve the order i want the order data grid to show this information: Date / Full Name / Phone / statut / City / Address 1 / Product title + Variant / Total Price / Note / source / Quantity. and i want to be able to change the status from data grid and from edit with theses status: Confirmé, Nrp, Réalisation, Pickup, En cours de livraison, Annuler, Échange, En attente, Numéro incorrecte, Reportée, Achat tissu, Disponible en stock, Remboursement"
- **What `INV-32` brings:** the manual **Order status** — the thirteen labels the human typed, fixed and in her order, French, default **Confirmé** for existing and new orders, label only, any member; changed from the grid pill, from **Order status** in Edit order, shown on the order page header, and filtered by a second **Order status** select beside today's **Delivery** filter. It never moves stock, marks delivered, cancels or blocks an action. No history, no Settings list, no meaning inferred ("Nrp" stays as typed).
- **What the split brings:** `INV-39` first — the delivery City/Address and the price snapshot; then `INV-38` — the wider grid. Both share this UI card and are built after `INV-32`.
- **Decided by the human (2026-11-30, all twelve questions on the product-owner's recommended option):** the 13 labels stay exactly as typed (French, fixed, no translation, no expansion of "Nrp"); two statuses, label only (manual Order status beside the automatic Delivery status); any member; existing and new orders start **Confirmé**; per-order optional City and Address 1, prefilled from the client's city; **Total price snapshotted** from the products' selling prices, no price left out; the client's source on every order; one row per order; all 11 columns, no column chooser; Date and Status sorting only; badge picker + Edit order field + order page header + second filter; compact phone card; one UI card. The build was split on 2026-12-01 into `INV-39` and `INV-38`.
- **What exists today:** an order's state is worked out from its units (Not started, In progress, Delivered, Cancelled; INV-14) and filtered Open orders / Delivered / Cancelled / All orders. Orders carry a client, a date, a note and lines (product, colour, size, quantity); they carry no price and no address. Clients carry name, phone, city and source.
- **Open questions:** none. The twelve answers are above; the remaining design points are in the UI card.

#### `INV-39` · Order delivery and prices

- **Type:** Feature | **Priority:** Should | **Size:** M | **Status:** `Done` (accepted by the human 2026-12-02 after the click-through; a `3fd791b`, b `5bc2087`, c `78746e8`, d `69e95b6`, e `e093725`, fix `7288f51`; UI card `3d170f6`; the b stale-marker race and the seven UX findings were closed)
- **Cards:** shares [INV-32's UI card](stories/INV-32-orders-grid-ui.md) (`Approved`, amended 2026-12-02) · [development card](stories/INV-39-order-delivery-and-prices.md) (`Done`) · design [INV-32-orders-grid](design/specs/INV-32-orders-grid.md).
- **What it brings:** the per-order **City** and **Address 1** (form and order page **Deliver to**), the price snapshot (line unit price, stored total, `prices_saved_at` marker, old-order rule, removed-line sum), the read-only form prices, and the order page price/partial **No price** copy.
- **Place in the order:** Done 2026-12-02. **`INV-38` → `INV-27` → `INV-9` → `INV-7`** now follows.

#### `INV-38` · Wider Orders grid

- **Type:** Feature | **Priority:** Should (the human's own request) | **Size:** M (the trim; the tech-lead sizes it) | **Status:** `Done` (accepted by the human 2026-12-04 after the click-through; a `36b7e6d`, b `cc6471b`, c `e79d129`, d `753a2c9`, fix `7ac623a`; docs `146a8f5`, `c4b2c14`, `b1bfb25`, `d502452`; the loading focus/scroll, coarse 44, growing Total and sr-only Empty fixed)
- **Cards:** shares [INV-32's UI card](stories/INV-32-orders-grid-ui.md) (`Approved`, amended 2026-12-03) · [development card](stories/INV-38-wider-orders-grid.md) (`Done`) · design [INV-32-orders-grid](design/specs/INV-32-orders-grid.md).
- **What it brings:** the Orders page as the wide grid: the eleven columns, pinned Date/Full name/actions and the labelled sideways scroll, Date/Status sorting, the compact phone card, the states and the browser path. The City/Address/Total price values are `INV-39`'s data; the status pill and filters are `INV-32`'s. It does not add price, address, form or order-page work.
- **Place in the order:** Done 2026-12-04. **`INV-27` → `INV-40` → `INV-9` → `INV-7`** now follows.
- **Technical work:** approved 2026-12-03; four steps a–d delivered (`36b7e6d`, `cc6471b`, `e79d129`, `753a2c9`), fix `7ac623a`; all APPROVED. Accepted notes: pagination loading, status-desc Sort select, 12-digit PG visual gap. Deferred later candidates (no IDs): the **Other** source free text and the `aria-busy`/`aria-describedby` polish.

#### `INV-27` · TV link and access
- **Type:** Feature | **Priority:** Should | **Size:** M (the TV link/access; INV-40 is M) | **Status:** `Done` (accepted by the human 2026-12-07 after the click-through; a `1fb7ed8`, b `136a445`, c `073820b`, d `e5b5900`, e `c147238`, fix `f3cfcc8`; docs `6e3b549`, `89abdce`, `4b3a9b7`; the fix closed the five designer should-fixes and the former-member/pgsql notes; accepted notes: two **Close** names later, browser clean-context internals, clipboard text not read, shell empty until INV-40, ship together).
- **Cards:** [Development card](stories/INV-27-live-production.md) (`Done`) · [UI card](stories/INV-27-live-production-ui.md) (`Approved`, amended 2026-12-07) · design [INV-27-live-production](design/specs/INV-27-live-production.md).
- **Split and name (2026-12-04, human):** the board header is **Live production** (no workshop name/S-46); the original card is split into this **TV link and access** card and **INV-40 · Live production board**. **INV-27 is `Done` 2026-12-07; INV-40 is `Ready`.** The order is **INV-40 → INV-9 → INV-7**. The original 2026-11-11 decisions below remain the product record; the board-specific ones now belong to INV-40.
- **Decided by the human (2026-11-11, D-33):** (1) **Open on TV** on Progress opens the board in a new window, and the address can be bookmarked; (2) the board is opened by a **private share link with no sign-in** (the TV is never signed in); the owner creates, copies and switches off the link in the app; (3) a refresh every 15 seconds (default); (4) new orders = open orders of the last 48 hours, newest first, older not-started orders under **Waiting**; (5) a finished batch leaves at once, with a **Put in stock today** counter; (6) one screen, two zones (production left, orders right); (7) the look follows the user's theme (refined into Light / Dark / Follow the TV on the link, preset to the owner's setting, confirmed by the human the same day); (8) the TV shows the client's full name and city; (9) place in the order: `INV-21` → `INV-27` → `INV-17` → `INV-9` → `INV-7`.
- **Settled by the product-owner on the designer's questions (2026-11-11):** product photo on a batch card (64 px, initials when none); date and clock on the board; a change stays highlighted 2 minutes; a shelf line on each new order; **Waiting** = open orders recorded more than 48 hours ago with nothing delivered yet; "new" means recorded in Invory in the last 48 hours (not dated in them: the order date is what the owner typed), and "waiting" counts whole days from the order date (2026-11-12); one link per workshop (a new link replaces the old one); any member of the workshop may create or switch off the link, the dialog shows who (no roles yet, ADR-0013); the link lives in the **Open on TV** dialog on Progress only; past 5 batches in a column every column switches to one-line cards, then "and N more batches". **One UI card** for the screen; the development card is split into a link-and-production-zone part and an orders-zone part only if the tech-lead rates the work above M (the split takes the next free IDs).
- **The request, from the human (2026-11-11):** "i want build feature live production to track all product begin processed from progress this screen i want be able to open it in separate windows browser that i can put in TV so team can track what is been processed i live and also orders that newly came and will need to make cool ui simple for the user."
- **What it brings:** the private TV link and the **Open on TV** dialog: create/copy/open/switch off/create a new link, the look stored on the link, the amber warning, and the public route that opens the board page (INV-40). It changes no stock, unit, batch, order, status or price.
- **What it builds on:** the Progress header/actions and the approved UI card; the board page and its data are INV-40.
- **Proposed place (the product-owner recommends; the human decides):** right after `INV-21`, before `INV-17`: `INV-21` → `INV-27` → `INV-17` → `INV-9` → `INV-7`. Why: it needs nothing from `INV-21`'s code, the human's own small asks have jumped the queue before, and it is cheaper than `INV-17`. The design work is docs-only and can start now without touching `INV-21`.
- **Also answered by the human (2026-11-11, the recommended options):** a link never expires until switched off; "Put in stock today" is net since midnight; the shelf line compares each order with the shelf alone. The UI card was approved 2026-11-12; INV-27 is `Done` 2026-12-07 and INV-40 is `Ready`.
- **Place in the queue moved (2026-11-13, D-36):** the human moved `INV-17`'s work ahead of this card. **Order now:** `INV-31` →
  `INV-17` → `INV-27` → `INV-9` → `INV-7`.

#### `INV-40` · Live production board
- **Type:** Feature | **Priority:** Should | **Size:** M | **Status:** `Done` 2026-12-08 (split from the original INV-27, 2026-12-04; UI card `Approved`, amended 2026-12-08; Technical work a–g approved 2026-12-07; accepted after the click-through; a `ef720fd`, b/c `ad7d51a`, d/e/f `671b3f9`, g `52c42a7`; docs `50cbc28`; test fixes `2b3de13`, `7e81301`).
- **Cards:** [Development card](stories/INV-40-live-production-board.md) (`Done`) · [UI card](stories/INV-27-live-production-ui.md) (`Approved`, amended 2026-12-08) · design [INV-27-live-production](design/specs/INV-27-live-production.md).
- **What it brings:** the board page the TV link opens: batches by phase, **New orders**/**Waiting**, 15 s refresh, the states, the TV/phone layouts and accessibility. Header **Live production** (no workshop name); no hand-set Order status, the client's own city, no Source; read-only, no stock/unit/batch/order/status/price write.
- **Place in the order:** Done 2026-12-08; next **INV-9 → INV-7**.
- **Technical work:** a–g approved 2026-12-07; delivered and accepted 2026-12-08.

#### `INV-31` · Every move joins its start's batch
- **Type:** Feature | **Priority:** Should | **Size:** M (the tech-lead's steps a–d, about 1,080 lines planned, ~550 delivered over 4 commits) | **Status:** `Done` (accepted by the human 2026-11-14 after the click-through; code `88ad89a` (a), `0cc198a` (b), `2a7da95` (c), `eb40a9f` (d)). This entry stays until the next clean-up, then moves to the archive.
- **Cards:** [Development card](stories/INV-31-batch-joining.md) (`Done`) · points at the already-approved [INV-17 UI card](stories/INV-17-per-unit-qr-ui.md) (its screens cover this card's scope too; no new UI card was needed).
- **Where it comes from:** carved out of `INV-17`'s Technical work on 2026-11-13 (steps INV-17-a to INV-17-d), because it changes how
  every move on Progress behaves app-wide, with or without a QR code, independent of unit codes. Built and accepted on its own first.
- **What it brings:** units moving into a phase join the batch already there for the same start, instead of always making a new one;
  the batch card on Progress shows **Split from …** and a start line summarising where a start's units are; a ticket of a batch whose
  units all moved on refuses with "… Scan the ticket of B-0153 instead."
- **Took from `INV-17`'s card (the product-owner's wording split):** AC-5 ("Every move joins") in full; the "ticket of a batch whose
  units all joined another" bullet of AC-9; the "Split from …" and start-line sentences of AC-4. `INV-17` keeps everything about unit
  codes themselves (steps e–p): the Start batch tick, Print unit codes, the unit label, the unit confirm, refusals and fast scanning.
  One piece of AC-5 stayed in `INV-17` as a new AC-5 of its own (coded units moving lowest numbers first in a window move), since that
  needs unit codes to exist.
- **One extra round before acceptance (2026-11-14):** the ui-ux-designer's and the tech-lead's own review found three should-fix gaps,
  fixed inside this card rather than carried into `INV-17`: the Move window's join/split note now has a screen-reader live region; the
  Progress start line's full text is reachable by keyboard (the app's own Tooltip, not a native hover-only title); the phone card's
  **Split from …** and start line are full-width rows, matching the approved board, instead of a squeezed block beside the batch
  number (AC-3 reworded by one line for this).
- **Still owed, not blocking (flagged at acceptance):** `composer test:pgsql` (the PostgreSQL parity run; Docker was down for the whole
  build — this migration adds PostgreSQL-only composite keys and a CHECK-constraint swap, untested on Postgres) and `php artisan
  migrate` on the dev database `laravel` (never run by an agent). Both owed once Docker is up. **Also noted:** one small test-coverage
  gap the tech-lead flagged — a joined batch's ticket whose holder was later undone isn't covered by a test; optional follow-up, the
  tech-lead's call whether it is worth a `TECH-DEBT.md` entry.
- **Decided by the human (2026-11-13):** the split, and moving `INV-17`'s work ahead of `INV-27` in the queue. **Order now (D-36):**
  `INV-31` → `INV-17` → `INV-27` → `INV-9` → `INV-7`. **Carried out:** `INV-31` done 2026-11-14; `INV-17` is next.

#### `INV-17` · Per-unit QR codes: move units one by one, besides batches
- **Type:** Feature | **Priority:** Should (the human's order, D-28, puts it ahead of the Must `INV-9`) | **Size:** L, built on top of `INV-31` | **Status:** `Done` (accepted by the human 2026-11-16 after the click-through; code `7faa6bb`, `aff6d03`; docs `b104bed`). This entry stays until the next clean-up, then moves to the archive. Trimmed on 2026-11-13 (D-36): it no longer states how a move joins its start's batch, or the Progress card's "Split from …" line and start line — that is `INV-31`, built and accepted first.
- **Cards:** [Development card](stories/INV-17-per-unit-qr.md) (`Done`) · [UI card](stories/INV-17-per-unit-qr-ui.md) (`Approved`, 2026-11-06) · design [INV-17-per-unit-qr](design/specs/INV-17-per-unit-qr.md).
- **One fix round before acceptance (2026-11-15/16):** the ui-ux-designer's review found five should-fix gaps, all fixed inside this
  card: a Scan-page outcome (moved, put in stock, Not moved, a refusal, Couldn't load) now always shows in one slot, replacing the
  one before it, whether fast scanning is On or Off; the Start batch tick's whole boxed row ticks the box, not just the checkbox;
  Print unit codes opens with focus on its print button, so Enter prints rather than closing the window; dark-mode red error text
  reads at 4.5:1 or more; the Progress header's button reads **Scan**, not "Scan a ticket". AC-1, AC-3, AC-8 and AC-10 were amended
  to state this plainly.
- **Nothing still owed:** `composer test:pgsql` is green (3,373 tests, 30,626 assertions) and the dev database `laravel` is migrated.
  `INV-33` (minor tech-debt clean-up) was proposed by the tech-lead with this delivery; it is in [TECH-DEBT.md](TECH-DEBT.md), no
  action needed here. **`INV-27` is next, then `INV-9`, `INV-7`.**
- **What it brings:** in Progress the workshop keeps batch progress and adds progress per unit. A unit gets its own QR code; scanning
  it moves only that unit, through the same phases, until it is put in stock. Scanning a batch's work ticket still moves the batch.
- **The request, from the human (2026-11-06):** "In Progress we want to keep the batch progress, and add progress per item. Generate a
  QR code for each product (unit) and track its phases until the final step. Whenever a code is scanned, only that product moves."
  On how it relates to the batch tickets: "I want the system to handle both, based on what the user chooses: move a batch, or move one
  by one."
- **Decided by the human (2026-11-06, D-28):** per-unit QR codes come **alongside** today's batch tracking; the system supports **both**
  modes and the user chooses. Queue: after `INV-16`, before `INV-9`.
- **Interaction model, decided by the human (2026-11-06):**
  - **Model B with regrouping:** a unit scan splits that unit off its batch and moves it one step; it joins the batch of the same start
    already in that phase; a batch has one phase. The paper decides the mode: a ticket moves a batch, a unit label moves one unit.
  - **Unit codes** are made by an optional tick at Start batch (off by default) and by **Print unit codes** in a batch's "⋯" menu.
  - **Last phase:** a unit scan asks "Put 1 unit in stock?" and is a restock of 1 (Reference = the batch it is in then, Note "From
    production"), one restock per scan.
  - **Fast scanning:** a Scan-page switch "Move units as soon as I scan", off by default, remembered on the device.
  - **Out of scope** (later cards): lost or defective units, and undoing a mistaken scan.
- **Settled in the UI card draft by the product-owner (2026-11-06, from the designer's questions):** fast mode moves unit labels only (a
  ticket always asks) and puts a unit in stock at once; a unit the system has ahead of the floor is not refused (the confirm names
  "Finishing (now)" and Move back is the fix); every move joins a batch of the same start already in the phase, and the batch already
  there keeps its number; a separate "Unit label size" in Settings › Labels; the button is **Find**; the Start batch tick is not
  remembered; a partly used A4 sheet ("Start at slot") is decided together with `INV-9`.
- **UI card approved by the human (2026-11-06), with three answers:** (1) a unit ahead of the floor is not refused (the recommended
  option); (2) every move joins a batch of the same start already in the phase, batches without unit codes included; (3) the two
  limits (200 units at a start with the tick on, 100 labels at a time) are left to the tech-lead.
- **What exists:** `INV-5` (batches move through phases, Put in stock, Undo batch, split) and `INV-15` (a work ticket and QR per batch;
  the Scan page moves a whole batch; moving part of a batch by scan was left out). Barcodes per colour and size (`INV-8`) identify a
  variant, not one unit.
- **Development card (2026-11-06):** the UI card's ten checks are taken over as AC-1 to AC-10. It states plainly that **every move
  joins** a batch of the same start already in the phase, which changes INV-5's splitting (today a partial move always makes a new
  batch), also for batches without unit codes. The two limits (200 units at a start with the tick on, 100 labels at a time) are
  placeholders left to the tech-lead.
- **Built after `INV-18` and `INV-16`:** nothing in the card needs their data, but Start batch's materials and "Can produce now" are
  then the per-variant ones from `INV-16` (the card quotes no material figures for that reason), and the sizes on a unit label are
  the product's own from `INV-18`.
- **Card approved by the human (2026-11-06, `Ready`), with these answers:** (1) the card stays one L card; the tech-lead proposes a
  split only if it rates the work above L; (2) the unit toasts stay as written ("1 unit of Denim Jacket · Indigo S moved to
  Finishing.", "… and joined batch B-0155.", "1 unit of Denim Jacket · Indigo S put in stock."), and the note's last sentence is dropped
  when all units of a batch move; (3) batches of one start that already sit side by side in a phase are **left as they are** (nothing
  is merged), and the next move into that phase joins the lowest-numbered one (written into AC-5 and "How it works today").
- **Split decided (2026-11-13, D-36):** the "every move joins" part, the AC-9 "no units left" ticket refusal and the "Split from …"
  / start-line sentences of AC-4 moved to `INV-31`, built and accepted first (see its own entry above); this card's AC-5 now covers
  only coded units moving lowest numbers first. The queue also moved this card ahead of `INV-27`.
- **Technical work approved 2026-11-14:** both this card's (steps e–p) and `INV-31`'s. **`INV-31` done and accepted 2026-11-14**
  (see its own entry above). **Next:** the tech-lead dispatches this card's steps e–p (`INV-31` → `INV-17` → `INV-27` → `INV-9` →
  `INV-7`).

> [!abstract] Unscheduled Idea
> **Production for the shelf:** A batch with no attached client moving through production phases, ending with "Put in stock". *(No ID assigned yet.)* Since 2026-11-01 this is no longer an idea apart: it is how Progress works, and it is now `INV-5`'s rewritten card.

> [!abstract] Unscheduled Idea
> **Barcodes tab polish (from the INV-8 UX review, 2026-11-01):** a visible focus after "Generate" lands on the table; the confirm button
> keeps the keyboard focus while generating; SKU and "N more" links get bigger tap targets on a phone; the table has one name for screen
> readers, not two. Could / S. Best planned with INV-9, which touches the same tab. *(No ID assigned yet).*

---

## 🏛️ Decisions That Shape the Backlog

> [!summary] Core Operational Rules
> - **D-42 (2026-12-08, human; completed 2026-12-09):** `INV-42` (Start production from an order) is placed **first**, ahead of the `Ready` `INV-9`:
>   **`INV-42` → `INV-9` → `INV-7` → `INV-41`**. The six shortcut answers, all the recommended options: shortcut only (no linked
>   batch, no reservation); on each product card of the order page; the shortfall pre-filled (`To deliver − On the shelf now`);
>   "the colour doesn't exist" means a product colour short on stock only; units To deliver only; `INV-42` first. A new request adds a
>   **One product** mode to the same button; **answered 2026-12-09**: one physical unit; a **new per-unit production record with no
>   batch number** (not a batch of 1), taking 1 unit's materials and adding 1 unit to stock; the drop-down lives only on the order
>   page's product card, inside `INV-42`; Progress's Start batch stays as today. Sized **L**, kept as **one card** by the human (no split; the tech-lead may
>   slice the build into steps). Next free ID: **INV-43**.
> - **D-37 (2026-11-14, human):** approved the tech-lead's Technical work for `INV-31` (steps a–d) and `INV-17` (steps e–p). Both
>   cards move to `Planned`.
> - **D-36 (2026-11-13, human):** `INV-17` (Per-unit QR codes) is split in two: `INV-31` ("Every move joins its start's batch") takes
>   the "every move joins" rule in full, the AC-9 "no units left" ticket refusal, and the "Split from …" / start-line sentences of
>   AC-4; it is built and accepted first, because it changes how every move on Progress behaves, with or without a QR code. `INV-17`
>   keeps the unit codes themselves (Start batch tick, Print unit codes, the unit label, the unit confirm, refusals, fast scanning),
>   plus a new AC-5 of its own (coded units moving lowest numbers first). `INV-31` points at the already-approved INV-17 UI card
>   rather than a UI card of its own. The human also moved `INV-17`'s work ahead of `INV-27` this session. **Order now:** `INV-31` →
>   `INV-17` → `INV-27` → `INV-9` → `INV-7`. Next free ID: **INV-32**.
> - **D-34 (2026-11-13, human):** the acceptance review of the delivered `INV-21`, all recommended options. Colours keep the order of Settings › Colours (with the default list, Black comes before Indigo); the app's toast "Material created." stays; the column "In stock" stays; the Add-colour texts name the product, not "jacket" ("…so Denim Jacket can't be made in Light wash."); in the switch-back window **Keep stock per colour** stays usable while loading and on failure; a colour the material lacks on a cost-per-colour material shows "No unit cost yet. Add Light wash to Denim 12oz." and no margin; focus after adding a colour from Start batch returns to the link, or stays in the window if the link is gone; the "2 colours" button is named "2 colours, show stock by colour for Denim 12oz"; the Undo window's missing explanation is a fifth touch of `INV-26`; small wording: "The stock would exceed 9,999,999,999.9999.", "1 of 12 colours needs restock" / "0 of 12 colours need restock", "No colour needs restock.", the toast "Couldn't open Restock for Denim 12oz. Try again."; on a phone the Restock sheet keeps a 44 px Cancel button beside Add to stock; the bottleneck callout adds "It's also below its reorder level" only when the limiting colour is itself low. The designer's other findings are `INV-28`.
> - **D-33 (2026-11-11, human):** `INV-27` (Live production screen) is registered and placed after `INV-21`, before `INV-17`: `INV-21` → `INV-27` → `INV-17` → `INV-9` → `INV-7`. The board is read-only, opens through a private link with no sign-in, refreshes every 15 seconds, shows production by step (left) and new orders from the last 48 hours with older not-started orders under Waiting (right), a Put in stock today counter, and the client's full name and city. The UI card is drafted. **Answered the same day, all the recommended options:** the look is chosen on the link (Light / Dark / Follow the TV, preset to the owner's setting); a link lives until the owner switches it off; "Put in stock today" is net since midnight (an undo takes units off); each new order's shelf line is compared with the shelf on its own, as the order page does.
> - **D-32 (2026-11-09, human):** the tech-lead's eight questions on `INV-21`, all the recommended options: ranges per colour in "View by colour"; "20 units, in Black"; no reorder level means never Low; a colour a cost-per-colour material lacks has no cost and is left out of the cost and margin ranges; a mixed Start batch with a per-colour material reads "… Restock them first, or lower the units."; switch entries "Split by colour" and "Joined into one stock"; an Undo batch gives nothing back to a colour the material no longer has; four small UI-card touches become `INV-26` (`Idea`). Six criteria edited, re-approval needed.
> - **D-31 (2026-11-09, human):** INV-16 accepted without a click-through, and the decisions of its UX review: a blank switch to By colour and size opens the first colour; the Composition table's footer badge follows the Products list badge ("16–112 units", "0–112 units" in warning, "Can't produce" only when best is 0); a One size product's field is named "Indigo, One size"; a line with no material can't be switched ("Choose a material first."); taking a colour off while quantities exist shows a quiet line under Colours, with no question; pressing By colour and size and straight back restores the typed quantity and asks nothing; the Capacity by colour skeleton stays as built; the summary's "only" rule and the Capacity by colour caption stay as polish (INV-25). Order: `INV-21` → `INV-17` → `INV-9` → `INV-7`.
> - **D-30 (2026-11-08, human):** materials get **stock per colour** (a per-material setting, default = one stock as today), matched to product colours by colour, with an optional **cost per colour**, per-colour restock, no merge of existing per-colour-named materials, and a simple per-colour stock screen. Registered as `INV-21` (`Idea`). **Order decided the same day: `INV-16` → `INV-21` → `INV-17` → `INV-9` → `INV-7`.** Also decided: cost per colour only exists with stock per colour; switching on asks for the colour that gets the existing stock; switching off asks for confirmation (and which cost to keep); a missing colour shows 0 can produce with "Add <colour> to this material"; the free-text Colour field stays a plain description; one restock covers several colours; one reorder level per material, applied to each colour. Also decided: each variant takes from its own colour's stock on "same for every variant" lines; a colour leaves a material only while its stock is 0 and it has no history; inventory value is the sum of quantity × that colour's cost; no hint for look-alike materials. All twelve questions are settled. **On the UI card (same day):** the material is Low when any colour is at or under the level and Out only when every colour is 0 (the dashboard counts materials and names the colours); a new colour on a cost-per-colour material needs its cost; the restock price checkbox stays checked by default. The UI card was validated by the human the same day (`Approved`). This lifts the "can be added later" line of ADR-0027's rejected alternatives.
> - **D-29 (2026-11-06, human):** sizes chosen per product and managed in Settings, like units, come **first** as `INV-18` (an `Idea`; the human's answer on `INV-16`). `INV-16` stays `Ready` but is **on hold until `INV-18` is done**; its Technical work is replanned then (category lock → "a size with cells can't be taken off", sizes from the product's own list). Order: `INV-18` → `INV-16` → `INV-17` → `INV-9` → `INV-7`. **Carried out: INV-18 done 2026-11-07 (`e069997`).**
> - **D-28 (2026-11-06):** `INV-17` (per-unit QR codes) is registered and placed after `INV-16`, before `INV-9`: `INV-16` → `INV-17` → `INV-9` → `INV-7`. Scope: unit QR codes **alongside** batch tracking; both modes supported, the user chooses. The interaction model was decided the same day (see Item Details). Development card approved (`Ready`) 2026-11-06: one L card; toasts as written; old side-by-side batches of a start are left as they are and the next move joins the lowest-numbered one.
> - **D-27 (2026-11-06):** `INV-16` moves to the front of the queue, ahead of `INV-9` and `INV-7`.
> - **D-20 (2026-10-24):** Card flow paused. Open items placed on hold for variant rework (`INV-n` sequence).
> - **D-26 (2026-11-03):** `INV-13` then `INV-14` move ahead of INV-3's acceptance and `INV-9`.
> - **D-25 (2026-11-02):** `INV-15` moves ahead of INV-3's acceptance and `INV-9` (its development card first); its Ticket size part waits for INV-9's `Settings › Labels`.
> - **D-24 (2026-11-02):** `INV-5` moves ahead of INV-3's acceptance and `INV-9`; it is split into `INV-5` (Progress) and `INV-15` (work tickets and Scan), sharing one UI card.
> - **D-23 (2026-11-02):** `INV-3` moves ahead of `INV-9`.
> - **D-22 (2026-11-02):** `INV-4` moves ahead of `INV-9` and `INV-3`, and takes in `INV-12` (New order's phone-first Client card).
> - **D-21 (2026-10-24):** Execution order set: `INV-1` ➔ `INV-2` ➔ `INV-3` ➔ `INV-4` ➔ `INV-5`. Technical items get `INV-n` numbers without UI cards.
> - **D-9 (2026-10-14):** One workshop per account. Catalog permissions scoped to workshop members.
> - **D-10 (2026-10-15):** "Start cutting" deducts raw materials from stock.
> - **D-12 (2026-10-15):** Phase 5 active. Remaining Phase 4 items postponed.
> - **D-15 / D-16 (2026-10-18):** Products by size. Count units per size when ordered, in production, and on shelf. Category dictates sizes (Apparel: S-XL; Footwear: 36-46; Other: One size). Single price and SKU across sizes.

<details>
<summary><b>📜 Click to view full historical architectural decisions (Q1–Q8, D-1 to D-17, S-60 to S-73)</b></summary>

- **Q1:** Native serving.
- **Q2:** Units editable; conversions handled later.
- **Q3 / D-9:** Workshop catalog editable by workshop members.
- **Q4:** Bigint keys (provisional).
- **Q6:** Currency/locale set in configuration.
- **Q7:** Units locked while in active use.
- **Q8:** Sales are stock-neutral; hard delete.
- **D-1:** GitHub repository with CI running on every push.
- **D-3:** Phase 4 scope approved.
- **D-8:** Overhead cost optional (blank = 0).
- **D-11 (2026-10-16):** Cutting rules. Refuses cutting beyond available stock. "Move back" restores exact deducted materials.
- **D-13:** `S-08` and `S-29` closed on `main`.
- **D-17 (2026-10-22):** Size cards approved (`S-60`, `S-61`, `S-56`, `S-57`).
- **S-56 (2026-10-23):** Finished stock rules. "Update stock" sets counts per size; chip UI layout; last save wins.
- **S-60 / S-61:** Size formatting in text ("36: 4 · 37: 8" vs "S 10 · M 20").
- **S-65 (2026-10-22):** Closing orders. Fully shipped orders transition to "Ready to close". Closing is final and permanent.
- **S-70:** Consistent size UI layout (44 px fields, 7-digit limits, explicit size tags).
- **S-71 / S-73:** Order and Product pages matched to design boards.

*Pending Decisions:* See [STATUS.md §2](STATUS.md#2-decisions-needed-from-you).
</details>
