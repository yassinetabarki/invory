---
id: INV-17
title: Per-unit QR codes
type: feature
phase: Colour × size variants
priority: Should
size: L
status: Done
created: 2026-11-06
tags:
  - story
  - variants
---

# INV-17 · Per-unit QR codes

> [!abstract] Description
> As a **workshop owner**, I want **an optional QR code on every unit, and scanning it to move only that unit**, so that **my team moves
> the pieces that are really ready (three of ten Indigo S jackets are ready for Finishing while seven are still being sewn) instead of
> the whole batch or counting units by hand**. A unit gets its own **unit code** (**B-0147-03**) and a **unit label** to stick on the
> piece. The paper in her hand decides: **a ticket moves a batch, a unit label moves one unit**. Batches and their tickets keep working.
> New: the tick "Also print a QR code for each unit" at Start batch; **Print unit codes** in a batch's "⋯" menu; the unit label and its
> printing; **Unit label size** in Settings › Labels; on the Scan page the unit confirm, the switch **Move units as soon as I scan** and its
> result card; on Progress the **Unit codes** badge. Changed: the Scan page's button is **Find** (it said **Find ticket**).
> Doesn't repeat how a move joins the batch of the same start already in a phase, or the Progress card's "Split from …" line and start
> line: that is **INV-31** ("Every move joins its start's batch"), carved out of this feature because it changes every move on Progress,
> with or without a QR code, and so is built and accepted first. This card builds on it: a unit scan, like any other move, joins the
> batch already in the phase it moves to.
> The pages are drawn in [[INV-17-per-unit-qr-ui]], which builds on [[INV-5-progress-ui]] and [[INV-15-work-tickets-scan]].
> Two limits are placeholders: **200 units** at a start with the tick on, and **100 labels** printed at a time. The tech-lead may set other
> numbers; the sentences then carry them.
> Left out on purpose: lost or defective units; undoing a mistaken scan (the way back is **Move back** and **Undo restock**); choosing
> "I am scanning at: Sewing" on the Scan page; starting a label sheet at a chosen slot (decided together with INV-9); any link between a
> unit and an order or a client.

> [!info] How it works today
> Nothing per unit. The smallest thing that moves is a **batch**: B-0147 (Denim Jacket · Indigo S, 10 units, in Sewing) is one row on
> Progress, and its ticket moves all its units at once. To move 3 of its 10 units, the team opens Progress, chooses **Move to Finishing**,
> types 3; since **INV-31**, those 3 units join the batch of B-0147's start already in Finishing, or become **a batch of their own**
> when there is none. Only when nothing of the start is in the destination does a move split off a new batch and a new ticket; a
> batch moved whole simply keeps its number.
> Start batch ends with "2 tickets to print" and nothing else. The Scan page says "Point the camera at the QR code on a work ticket.", has the
> field "Scan or type a batch number" and the button **Find ticket**, and every scan asks for a confirm that moves the whole batch.
> Settings › Labels has **Ticket size** only.

## Acceptance criteria

Today is 6 Nov 2026. The workshop's phases are **Sewing** and **Finishing**. The examples use these batches (the next free batch
number is B-0155; the Start batch example in AC-1 is made after the scan examples, so its batches are B-0156 and B-0157):

| Batch  | Product · colour · size | Units | Phase      | Started    | Unit codes             |
| ------ | ----------------------- | ----- | ---------- | ---------- | ---------------------- |
| B-0147 | Denim Jacket · Indigo S | 10    | Sewing     | 3 Nov 2026 | B-0147-01 to B-0147-10 |
| B-0149 | Denim Jacket · Indigo M | 6     | Sewing     | 4 Nov 2026 | none                   |
| B-0153 | Denim Jacket · Indigo M | 3     | Finishing  | 4 Nov 2026 | none                   |
| B-0150 | Denim Jacket · Indigo M | 4     | In cutting | 5 Nov 2026 | B-0150-01 to B-0150-04 |

B-0153 was split from B-0149 on 5 Nov 2026. The shelf for Denim Jacket Indigo S reads 0. The signed-in member is named **Admin**. A
**unit code** is the batch number and the unit's own number, two digits (three when the batch has 100 units or more: B-0158-112); it
**never changes**, even after the unit has joined another batch. A **start** is one batch as Start batch made it, with every batch its
units later split into (so always one product, one colour and one size).

- [x] **AC-1 · The tick at Start batch.** Start batch for the Denim Jacket with Indigo M 6 and Indigo L 10.
  - Under the grid "How many units of each colour and size?" and above the total there is a tick row: **Also print a QR code for each
    unit**, with the help line "Each unit gets a label to scan on its own. The batch still gets its ticket.". It is **off every time**
    the window opens; the choice is not remembered. **The whole boxed row ticks the box.**
  - Ticked, the total reads "Total 16 units · 2 batches (Indigo M 6, Indigo L 10) · 16 unit labels" ("1 unit label" for one). The
    materials taken, "Can produce now" and the shelf are exactly what Start batch gives without the tick.
  - After **Start batch**, ticked: the window reads "2 batches started" and "16 units of Denim Jacket started. Materials taken out of
    stock.", then two boxes, each with its own main button: "2 tickets to print" (B-0156 · Indigo M · 6 units, B-0157 · Indigo L · 10
    units) with **Print 2 tickets**, and "16 unit labels to print" (B-0156-01 to B-0156-06 · Indigo M, B-0157-01 to B-0157-10 · Indigo L)
    with **Print 16 unit labels**; then **Done**. Each button opens its own new tab and prints every label of the start in one go.
    One batch and one unit read "1 ticket to print" · **Print ticket** and "1 unit label to print" · **Print unit label**.
  - Not ticked: the window ends as today, with the ticket box only, and no unit codes are made.
  - Over the limit (200 units, a placeholder), ticked: "A start with unit labels can hold up to 200 units. Start fewer units, or
    untick the box." Nothing is started and everything typed stays. ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-2 · The unit label, and its size.** A unit label shows, in this order: the QR code on the left; the unit code in the number
  font, bold (**B-0157-03**); the product name in bold, two lines at most (**Denim Jacket**); colour and size ("Indigo · L"; only the
  colour, "Camel", for a "One size" product). No price, client, phone or variant barcode. It is always black on white, in dark mode too.
  - **Unit label size** is a second list in Settings › Labels, beside **Ticket size**: "A4 sheet, 24 labels (3 × 8)" (the default) or "50
    × 30 mm, one per label (label printer)", saved with **Save label settings** for the whole workshop. The line under the title reads
    "How your work tickets and unit labels print.".
  - On the A4 sheet each slot is 70 × 37 mm with the QR code 28 mm square; more than 24 labels continue on a second sheet. On the 50 × 30
    mm label the QR code is 22 mm square with its quiet zone, one label per page. A three-digit code (B-0158-112) stays on one line; a
    long name is cut after two lines.
  - Labels come in code order, batch by batch. They print only from Progress, in a new tab with no app frame that opens the browser's
    print window once drawn and keeps a **Print** button for a second try, as tickets do. If the browser blocks the tab: "Your browser
    blocked the unit labels' tab. Allow pop-ups for Invory, then print again."
  - The QR code holds a link with a secret code of its own, not the unit's number, and is readable at 22 mm. The phone's own camera,
    a scanner and the Scan page all read it: signed in, it opens the Scan page with that unit's confirm; not signed in, the sign-in
    page, then straight back to that confirm. ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-3 · Print unit codes.** The "⋯" menu of every batch, with or without codes, in every phase, has **Print unit codes B-0147** after
  **Print ticket B-0147** (In cutting: after **Undo batch**). It opens "Print unit codes · B-0147", the grey line "Denim Jacket · Indigo
  S · in Sewing: 7 units" (B-0147 after three units left) and one blue note. **When the window has loaded, the focus is on its print
  button (From unit, when a range is asked), so pressing Enter prints rather than closing the window:**
  - No unit has a code (B-0149, 6 units): "None of these 6 units has a code yet. Printing makes 6 codes, B-0149-01 to B-0149-06, and
    prints their labels. A code never changes."
  - All have a code (B-0147, 7 units): "All 7 units have a code. Printing again gives the same codes: B-0147-01, 02, 04, 05, 07, 08 and 10."
  - Some have a code (a batch of 7 units, 4 coded, whose start has used codes up to 10): "4 of these 7 units have a code. Printing makes
    codes for the other 3, B-0147-11 to B-0147-13, and prints all 7 labels." New codes continue the numbering of the batch's start and
    are never reused.
  - Then "Total 7 labels · Unit label A4 sheet, 24 labels (3 × 8)", the link **Change in Settings › Labels** (it opens in a new tab and its
    name says so), **Cancel** and **Print 7 unit labels**. Printing makes the codes and opens the labels in a new tab. The button names the
    count; there is never a "Print 0 labels".
  - Afterwards the batch shows the badge **Unit codes** (the words always shown), or **Unit codes: 4 of 7** when only some units have a code.
  - Over the limit (100 labels at a time, a placeholder; a batch of 130 units): two fields appear, **From unit** and **To unit**
    (positions 1 to 130); pressing the button with more than 100 reads "You can print up to 100 labels at a time. Choose a shorter
    range." Nothing is made or printed. The limit applies to this window; the end screen of AC-1 prints the whole start.
  - **Listing codes, one rule, everywhere.** A run of 3 or more codes in a row is written "B-0149-01 to B-0149-06"; otherwise the
    first code in full and the rest as bare numbers, joined the usual way ("B-0147-01, 02, 04, 05, 07, 08 and 10"; two codes:
    "B-0147-01 and 02"). A list of more than 10 codes this way shows the first 10 and then "and 37 more" (the exact count). ✅ 2026-11-16
    · aff6d03, 7faa6bb

- [x] **AC-4 · A unit moves alone.** The Scan page keeps its header **Scan**; the button is **Find** (it said **Find ticket**), the field
  reads "Scan or type a batch or unit number" and takes a unit as **B-0147-03**, **b-0147-3**, **B147-3** or **147-3**, and a batch as before
  (**B-0147**, **b-0147**, **B147**, **0147**, **147**). With the switch **Off** (AC-8) every scan opens a confirm that never moves
  anything by itself and never times out. B-0147 (10 units, coded, in Sewing), nothing of its start in Finishing:
  - Scanning B-0147-03 opens **Move to Finishing?**, "B-0147-03 · **1 unit** · Denim Jacket · Indigo · S · from batch B-0147", the path
    "In cutting ✓ · Sewing (now) · **Finishing** · Put in stock" and the grey-blue line "B-0147 keeps 9 units. This unit goes to
    Finishing as a batch of its own.", with **Move 1 unit to Finishing** and **Not now**. **Not now** moves nothing. A unit in B-0150
    (In cutting) offers **Move 1 unit to Sewing**.
  - **Move 1 unit to Finishing** leaves B-0147 with 9 units in Sewing and makes B-0155 with 1 unit in Finishing since today, showing
    the badge **Unit codes**. The unit keeps the code B-0147-03. The shelf, the materials and "Can produce now" don't
    change. The toast reads "1 unit of Denim Jacket · Indigo S moved to Finishing." and the field is empty and ready for the next scan.
  - After B-0147-06 and B-0147-09 are scanned the same way, B-0147 holds 7 units and B-0155 holds 3.
  - **The unit is the batch's last.** Scanning a unit when its batch then holds that one unit alone (B-0147 down to 1 unit) shows
    "This was B-0147's last unit: B-0147 moves on to Finishing." when nothing of its start is already there, or "This unit joins
    B-0155, already in Finishing (3 units, 4 after). B-0147 then leaves Progress." when it is. Either way B-0147 leaves Progress
    once the move is confirmed, keeping its own number and ticket as it goes (no split, no new batch).
  - Invory cannot know where a unit was scanned. The phase it has the unit in is always named "(now)"; a unit it has ahead of the floor
    is **not refused**, and **Move back** on Progress corrects one that was moved too far.
  - **Your scans today · 4** lists one line per scan, newest first, with a **Units** column ("1 unit", "5 units") that tells a unit line
    from a batch line; the newest 10, then **Show all 37 scans**. Empty: "No scan yet today." ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-5 · Coded units move lowest numbers first.** On a batch with some units coded, moving part of it through the **Move to …** /
  **Move back to …** window moves the lowest-numbered coded units first, then the uncoded ones. Given B-0147 (7 units, 4 of them coded
  B-0147-01 to 04), typing 5 under "How many units?" shows "Moves the lowest unit numbers: B-0147-01 to B-0147-04, and 1 unit without a
  code." (plural "…and 2 units without a code."). A batch with no coded units shows no such line, and which batch the moved units land
  on still follows INV-31's rule (join a batch of the same start already there, or split off a new one). ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-6 · A ticket after units left.** A ticket still moves a batch, with its current units, and always asks first, with the switch
  on or off. B-0147's ticket (7 units in Sewing; B-0155 holds 3 units of its start in Finishing) opens **Move to Finishing?**, "B-0147 ·
  **7 units** · Denim Jacket · Indigo · S · started 3 Nov 2026", **Move 7 units to Finishing**, and a grey-blue line:
  - units of the start ahead in another phase: "3 units of this start are already ahead (B-0155).";
  - units ahead in the phase it moves to (this case): "3 units of this start are already ahead (B-0155). These 7 units join them in
    Finishing.";
  - units also put in stock: "5 units of this start are already ahead (3 in B-0155, 2 put in stock).".
  - Pressing the button: B-0155 holds 10 units and B-0147 leaves Progress. If B-0147 holds 6 units when the button is pressed, nothing
    moves and the confirm says "B-0147 has changed since you scanned it: it now holds 6 units. Scan it again to move them on." ✅
    2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-7 · Put 1 unit in stock.** B-0155 holds 3 units in Finishing, the last phase (B-0147-03, -06 and -09). Scanning B-0147-03 (switch
  Off) opens **Put 1 unit in stock?**, "B-0147-03 · **1 unit** · Denim Jacket · Indigo · S · from batch B-0155", the path "Finishing (now) ·
  **Put in stock**", "Adds to your finished stock: Indigo S goes from 0 to 1.", **Put 1 unit in stock** and **Not now**.
  - Pressing it puts the shelf for Indigo S at 1 and Restocks lists one restock of 1 unit, dated today, by Admin, Reference "B-0155"
    (the batch the unit is in then) and Note "From production". B-0155 holds 2 units, and the start line (INV-31) reads "Sewing 7 ·
    Finishing 2 · In stock 1 of 10 started". Materials and "Can produce now" don't change. Toast: "1 unit of Denim Jacket · Indigo S
    put in stock."
  - Each unit is its own restock: a pile of 40 finished jackets scanned one by one lists 40 restocks.
  - **Undo restock** takes the unit off the shelf (Indigo S back to 0); the unit does not come back to Progress and its materials stay
    used. The start line's **In stock** count (INV-31) is unaffected by this: it stays "Sewing 7 · Finishing 2 · In stock 1 of 10
    started" even after Indigo S's shelf count returns to 0. ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-8 · Fast scanning.** The first row of the Scan page is a switch, the whole row its target: the label **Move units as soon as I
  scan**, the word **Off** or **On** in a pill, and one help sentence. It is **Off** at first and is remembered on this device.
  - Off: "Off: every scan asks you to confirm first. Remembered on this device." On: "On: a unit label moves its unit at once, with no
    confirm. A batch ticket still asks first. Remembered on this device." Changing it moves nothing and is announced: "Scans now move
    units at once." / "Scans now ask first." The field hint reads "A scanner works like typing. Each ticket or unit label opens its move
    to confirm." (On: "A scanner works like typing. Unit labels move at once; a ticket opens its move to confirm.")
  - On, scanning B-0147-04 moves the unit with no confirm, and a result card under the field (under the camera on a phone) replaces the
    last one: only one card ever shows there, success or refusal alike, and the one before it is gone the moment the next outcome is
    known. "Moving B-0147-04 …" (waiting); then **B-0147-04 moved to Finishing** with "1 unit · Denim Jacket · Indigo · S · joined
    batch B-0155 (now 4 units)" (or "new batch B-0155, split from B-0147"), the time, and the link "Wrong unit? Move it back on Progress ›
    Finishing."; a unit at the last phase puts itself in stock at once: **B-0147-03 put in stock**, "1 unit · Denim Jacket · Indigo · S ·
    Indigo S goes from 0 to 1" and **See the restock**; a refusal shows "Not moved" and its sentence (AC-9), in that same card, replacing
    whatever was there; idle: "Ready. Scan the next unit label." The field stays empty and focused, and the camera ignores a code it has
    just read for a few seconds (the tech-lead sets how many).
  - Every batch ticket, and a unit moved less than 2 minutes ago, still opens the normal confirm. That unit's confirm carries the warning
    "B-0147-04 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock." and the line "\"Move units as soon
    as I scan\" is on, but this unit was just moved, so Invory asks first."
  - The switch is named "Move units as soon as I scan", reads "on" or "off" with its help sentence, and works with Space and Enter. A move
    result is read politely; a refusal and "Couldn't move …" are read as alerts. Colour is never the only signal. ✅ 2026-11-16 ·
    aff6d03, 7faa6bb

- [x] **AC-9 · Refusals, errors and Undo batch.** Nothing moves in these cases; each is shown in red with the alert icon (in fast mode with
  the words "Not moved") and the field is ready again:
  - Unit already in stock: "B-0147-03 was put in stock on 6 Nov 2026. Nothing left to do." · **Scan another**.
  - Batch undone: "B-0150-02 was undone on 6 Nov 2026: its materials went back to stock. Nothing to move." · **Scan another**.
  - A code that is neither a ticket nor a unit label of the workshop (or is another workshop's): "This code isn't a ticket or a unit
    label of your workshop. Check the paper, or type its number." It never says that another workshop exists.
  - A unit number that doesn't exist: "B-0147 has no unit 12. Check the number on the label." A batch number that doesn't: "No batch
    B-0999 in your workshop. Check the number on the ticket." Not a number: "A batch number looks like B-0142 and a unit number like
    B-0142-03. Check what you typed."
  - Moved meanwhile: "B-0147-04 has moved since you scanned it: it is now in Finishing. Scan it again to move it on."
  - Phases changed meanwhile: "The phases have changed since you scanned. B-0147-04 now goes to Quality check." The button relabels.
  - Product deleted: "Denim Jacket was deleted, so B-0147-03 can't be put in stock." Other moves work.
  - Camera refused: "Invory can't use the camera. Allow the camera for Invory in your browser's settings, or type the batch or unit number."
  - Errors with **Try again**: "Couldn't move B-0147-04. Check the connection and try again." (in fast mode it scans the code again, so a
    move that did succeed asks first) · "Couldn't load unit B-0147-04. Try again." · "Couldn't make the unit codes. Try again." · "Couldn't load
    your scans. Try again." While loading, **Find** and **Print unit codes** show a spinner and keep their label; Your scans today shows its
    heading and 3 placeholder lines.
  - **Undo batch B-0150?** on a coded batch adds the warning "Its 4 unit codes stop working. Scanning one will say the batch was undone."
    ✅ 2026-11-16 · aff6d03, 7faa6bb

- [x] **AC-10 · Phone.** At 375 px nothing scrolls sideways (also at 320 px) and every control is at least 44 px.
  - Start batch: the tick is a boxed 44 px row under the grid, and the whole boxed row ticks the box; the bar fixed at the bottom keeps
    **Start batch** and **Cancel**; the end screen is the two boxes one under the other, each button full width.
  - Progress: the badge, "Split from …" and the start line sit inside the batch card; **More** opens a bottom sheet with its items at 48 px
    (the moves, **Print ticket B-0147**, **Print unit codes B-0147**).
  - Scan: the switch row first, then the camera ("Point the camera at the QR code on a work ticket or a unit label."), the result card
    directly under it so it stays on screen on a 375 × 812 phone, then the field ("Or type the batch or unit number") and **Find**. Every
    outcome (moved, put in stock, Not moved, a refusal, Couldn't load) shows in that same slot, whether the switch is On or Off. The
    confirm is a sheet from the bottom, its buttons one under another (the move button 56 px). **Your scans today** lines wrap. ✅
    2026-11-16 · aff6d03, 7faa6bb

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 12 commits
> Tech-lead · 2026-11-13 · approved 2026-11-14 · delivered 2026-11-15
> Why complex: a new table of unit codes, new contracts on Progress, Start batch, Print and Scan, and a write path that puts single
> units in stock. Size: about **3,320 lines** of production code (L–XL). Builds on [[INV-31-batch-joining]], which must be delivered
> first (starts, joining, the start line with its In stock count). Design record: [ADR-0031](../adr/0031-per-unit-codes.md) (§1 codes, §2 coded units in
> every move, §3 scanning), on top of [ADR-0030](../adr/0030-starts-and-joining-moves.md).

### In short
INV-31 has already taught every batch its start and made every move join the start's batch already in a step. On top of it, **unit
codes** arrive as rows that exist only when asked for (the tick at Start batch, or Print unit codes): each holds the unit's number in
its start, the batch it is in now and a secret for its QR code. Every window move carries the coded units with the lowest numbers
first, and a scan of a unit label moves exactly that unit one step, or puts it in stock as a restock of one unit. The labels print from
their own page in two sizes. The Scan page comes last: the unit confirm, the refusals, "Your scans today" and fast scanning. The limits
are set to **200 units** at a start with the tick, **100 labels** per print, and the camera ignores a code it has just read for **3
seconds**.

### Steps

| Step         | What it does                                  | Proves                        | Lane         | Who      | Size       |
| ------------ | --------------------------------------------- | ----------------------------- | ------------ | -------- | ---------- |
| **INV-17-a** | Unit codes in the database                    | AC-2, AC-3                    | CRITICAL     | Backend  | ~220 lines |
| **INV-17-b** | Making unit codes                             | AC-1, AC-3                    | CRITICAL     | Backend  | ~320 lines |
| **INV-17-c** | Coded units follow the windows' moves         | AC-3, AC-5, AC-9              | CRITICAL     | Backend  | ~250 lines |
| **INV-17-d** | The unit labels' data and their size setting  | AC-2                          | CRITICAL     | Backend  | ~200 lines |
| **INV-17-e** | The tick and the end screen of Start batch    | AC-1, AC-10                   | CRITICAL     | Frontend | ~280 lines |
| **INV-17-f** | Print unit codes, the badge, the Undo warning | AC-3, AC-4, AC-5, AC-9, AC-10 | CRITICAL     | Frontend | ~350 lines |
| **INV-17-g** | The unit label sheet and Settings › Labels    | AC-2                          | NON-CRITICAL | Frontend | ~280 lines |
| **INV-17-h** | What a unit scan or a ticket finds            | AC-2, AC-4, AC-6, AC-9        | CRITICAL     | Backend  | ~320 lines |
| **INV-17-i** | Moving or stocking one unit                   | AC-4, AC-6, AC-7, AC-8, AC-9  | CRITICAL     | Backend  | ~300 lines |
| **INV-17-j** | Scan page: unit confirm, refusals, your scans | AC-4, AC-6, AC-7, AC-9, AC-10 | CRITICAL     | Frontend | ~350 lines |
| **INV-17-k** | Fast scanning                                 | AC-8, AC-10                   | CRITICAL     | Frontend | ~300 lines |
| **INV-17-l** | Golden path in the browser, desktop and phone | AC-1, AC-4, AC-7, AC-10       | NON-CRITICAL | Frontend | ~150 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green; the steps that touch
the database or its queries (a, b, c, h, i) also run `composer test:pgsql`. A step that changes `domain.ts` is one commit: the backend
developer changes the Resources and the types, and the frontend developer updates the fixtures that read them in the same commit. The
commits merge in the table's order.

#### INV-17-a · Unit codes in the database
**Commit:** `feat(production): unit codes table and the unit label size setting (INV-17-a)`

- `production_units`: workshop, start, `number` (unique per start), the batch that holds it now, `code` (24 letters and digits, unique,
  hidden from every page), status `in_production` / `in_stock`, the restock that took it and when. Restrict keys, the workshop composite
  keys and CHECKs on PostgreSQL.
- `production_batches.last_unit_number` (on the start's first batch, default 0): where a start's numbering continues, never reused.
- `production_batch_moves.production_unit_id` (nullable): the unit a scan moved.
- `workshop_label_settings.unit_label_size`: `a4_24` (the default) or `label_50x30`, with its CHECK.
- Model `ProductionUnit` (`BelongsToWorkshop`; `label` = the start's number and the unit's, two digits, three for every unit of a start
  begun with 100 units or more), its factory, the enums `ProductionUnitStatus` and `UnitLabelSize`; the workshop arch test lists it.
- Migration `2026_11_14_200000` (after INV-31's `2026_11_14_100000`; re-check the date before the brief).
- The tech-lead writes in this commit: ADR-0031's appendix applied to the costing skill, and `docs/ARCHITECTURE.md`.

**Tests**
- 1 schema dataset (PostgreSQL): a second unit 3 of one start, a unit in another workshop's batch, an unknown status or label size:
  refused.
- 1 label dataset: B-0147-03, B-0147-11, B-0158-001 and B-0158-112 (a start of 130), B-10000-07.

> [!example]- Files (≈12)
> - `.claude/skills/invory-costing-domain/SKILL.md`, `docs/adr/0031-per-unit-codes.md`, `docs/ARCHITECTURE.md`
> - `app/Enums/{ProductionUnitStatus,UnitLabelSize}.php` (new), `app/Models/ProductionUnit.php` (new), `app/Models/{ProductionBatch,ProductionBatchMove}.php`
> - `database/migrations/2026_11_14_200000_create_production_units_table.php` (new), `database/factories/ProductionUnitFactory.php` (new)
> - `tests/Feature/Production/ProductionUnitsSchemaTest.php` (new), `tests/Arch/WorkshopScopeTest.php`

#### INV-17-b · Making unit codes
**Commit:** `feat(production): make unit codes at Start batch and with Print unit codes (INV-17-b)`

- `MakeUnitCodes` (Action, under the production lock and the start's first batch): codes for a batch's units that have none, or for
  positions *from*–*to* of its units (coded units first by number, then the ones without a code), at most 100 at a time ("You can print
  up to 100 labels at a time. Choose a shorter range."); numbers continue the start's counter.
- `StartBatch` takes `unit_labels`: with it, at most 200 units ("A start with unit labels can hold up to 200 units. Start fewer units,
  or untick the box.", nothing started) and every unit coded in the same transaction. The `batches_started` flash gains the unit
  labels' lines ("B-0156-01 to B-0156-06 · Indigo M") and their count.
- `GET progress/batches/{batch}/unit-codes` (the window's facts and its blue note, written by the server for the three cases, and "Total
  7 labels · Unit label A4 sheet, 24 labels (3 × 8)") and `POST` the same address (makes the codes, flashes the labels to print).
  `UnitCodeList` writes every list of codes ("B-0149-01 to B-0149-06", "B-0147-01, 02, 04, 05, 07, 08 and 10"; past 10 codes, the
  first 10 and "and N more").
- Policy on both routes; another workshop's batch is a 404.

**Tests**
- 1 action dataset: none coded (B-0149, 6 codes 01–06), all coded (nothing made), some coded (11–13), a range of a 130-unit batch, 101
  in a range refused, a batch that left Progress refused.
- 1 Start batch test: AC-1's 16 units with the tick (16 codes, materials as without it), 201 refused with nothing taken.
- 1 route test: the three notes word for word, a guest, another workshop's batch (404).

> [!example]- Files (≈9)
> - `app/Actions/Production/{MakeUnitCodes,StartBatch}.php`, `app/Services/Production/{UnitCodeList,ProductionMessages}.php`
> - `app/Http/Controllers/ProductionUnitCodeController.php` (new), `app/Http/Requests/Production/{MakeUnitCodesRequest,StartBatchRequest}.php`, `routes/web.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Production/{MakeUnitCodesTest,StartBatchTest}.php`

#### INV-17-c · Coded units follow the windows' moves
**Commit:** `feat(production): coded units move with their batch, lowest numbers first (INV-17-c)`

- `MoveBatch` and `PutBatchInStock` (INV-31's join rule unchanged) carry coded units: a part takes the coded units with the lowest
  numbers first, then the units without a code; a batch that joins another hands all of them on; a part put in stock marks its coded
  units `in_stock` with the restock. Coded units never exceed a batch's units (ADR-0031 §2).
- `ProgressBatch` gains `unit_codes` (coded and units, or none); `GET progress/batches/{batch}/moving?units=` answers the line for a
  typed number: "Moves the lowest unit numbers: B-0147-01 to B-0147-04, and 1 unit without a code." ("… and 2 units without a code.";
  nothing for a batch with no code); Undo batch's preview gains the number of unit codes (its warning).

**Tests**
- 1 invariant test: a fixed sequence of every kind of move (part, whole, join, back, put in stock, undo) keeps coded ≤ units on every
  batch and every unit on exactly one batch.
- 1 dataset: AC-5's B-0147 (7 units, 01 to 04 coded) moving 5 (four codes and one without), all join (codes move to B-0155), part in
  stock, undone batch (codes stay on it).
- 1 contract test for `unit_codes` and the moving line.

> [!example]- Files (≈8)
> - `app/Actions/Production/{MoveBatch,PutBatchInStock}.php`, `app/Services/Production/{ProductionUnits,ProgressBook,ProductionReturns}.php`
> - `app/Http/Controllers/ProductionBatchMovingController.php` (new), `app/Http/Resources/ProgressBatchResource.php`, `resources/js/types/domain.ts`
> - `tests/Feature/Production/CodedUnitMovesTest.php` (new)

#### INV-17-d · The unit labels' data and their size setting
**Commit:** `feat(production): unit label sheet data, the unit link and the label size setting (INV-17-d)`

- `UnitLabelSheet`: the labels of some batches (every coded unit, in code order, batch by batch) or of one batch's range; each with its
  code, product, "Indigo · L" ("Camel" for One size) and the QR code of its link, through `TicketQr::encode()`.
- `GET progress/unit-labels` (page `progress/unit-labels`); `GET scan/u/{code}` behind `auth`, so a guest signs in and comes back to the
  unit's confirm (its lookup arrives in INV-17-h; until then the page opens with no confirm).
- Settings › Labels saves `unit_label_size` beside the ticket size; the props gain it and its two options.

**Tests**
- 1 sheet test: AC-1's start gives 16 labels in code order; a long link still encodes in at most 37 modules (version 5).
- 1 route test: guest redirected to sign in and back, another workshop's batch (404); 1 settings dataset (each size, an unknown one).

> [!example]- Files (≈8)
> - `app/Services/Production/{UnitLabelSheet,TicketQr}.php`, `app/Http/Controllers/{ProductionUnitLabelController,ScanController}.php`
> - `app/Http/Controllers/Settings/LabelSettingsController.php`, `app/Services/Labels/LabelSettings.php`, `routes/web.php`, `resources/js/types/domain.ts`
> - `tests/Feature/Production/UnitLabelSheetTest.php` (new), `tests/Feature/Settings/LabelSettingsTest.php`

#### INV-17-e · The tick and the end screen of Start batch
**Commit:** `feat(production): unit labels at Start batch (INV-17-e)`

- The tick row under the grid (off every time the window opens), the total with "· 16 unit labels", the 200 refusal under it, and the
  end screen's two boxes, each with its own button that opens its own tab ("Print 2 tickets", "Print 16 unit labels"; "Print ticket",
  "Print unit label" for one). A blocked tab: "Your browser blocked the unit labels' tab. Allow pop-ups for Invory, then print again."
- Phone: the boxed 44 px tick row; the two boxes one under the other, full-width buttons.

**Tests**
- 1 dataset on the dialog: unticked (today's end), ticked (two boxes and the totals), one batch and one unit (singulars), the 200 refusal
  with the typed values kept.

> [!example]- Files (≈3)
> - `resources/js/components/production/start-batch-dialog.tsx`, `resources/js/components/production/start-batch-dialog.test.tsx`
> - `resources/js/test/fixtures/production.ts`

#### INV-17-f · Print unit codes, the badge, the Undo warning
**Commit:** `feat(production): Print unit codes window and the Unit codes badge (INV-17-f)`

- **Print unit codes B-0147** in every batch's menu and the phone's More sheet; the window (the server's grey line and blue note, the
  total, **Change in Settings › Labels** in a new tab, **From unit** / **To unit** past 100, the spinner, "Couldn't make the unit codes.
  Try again."). The tab opens on the click and is pointed at the labels once the codes are made, so the browser lets it through.
- The badge **Unit codes** / **Unit codes: 4 of 7** in the batch cell; the line "Moves the lowest unit numbers: …" in the move windows
  of a coded batch; the Undo warning "Its 4 unit codes stop working. Scanning one will say the batch was undone."

**Tests**
- 1 window dataset: no codes, all coded, some coded, over 100 (the range fields and the refusal), error and retry.
- 1 test each for the badge (both forms) and the Undo warning.

> [!example]- Files (≈7)
> - `resources/js/components/production/print-unit-codes-dialog.tsx` (new), `resources/js/components/production/{phase-view,move-batch-dialog,undo-batch-dialog}.tsx`
> - `resources/js/components/production/print-unit-codes-dialog.test.tsx` (new), `resources/js/components/production/undo-batch-dialog.test.tsx`

#### INV-17-g · The unit label sheet and Settings › Labels
**Commit:** `feat(production): unit label sheet and Unit label size (INV-17-g)`

- Page `progress/unit-labels`: no app frame, the browser's print window once drawn, a **Print** button. A4: 3 × 8 slots of 70 × 37 mm,
  the QR 28 mm, a second sheet past 24. 50 × 30 mm: the QR 22 mm with its quiet zone, one per page. Black on white in dark mode too; the
  code on one line (shrinking for "B-0158-112"), the name cut after two lines.
- Settings › Labels: **Unit label size** beside **Ticket size**, and the line "How your work tickets and unit labels print."

**Tests**
- 1 page smoke per size (labels in order, QR drawn, no price or client); 1 settings test (the second list saves).

> [!example]- Files (≈5)
> - `resources/js/pages/progress/unit-labels.tsx` (new), `resources/js/pages/progress/unit-labels.test.tsx` (new)
> - `resources/js/pages/settings/labels.tsx`, `resources/js/pages/settings/labels.test.tsx`, `resources/css/app.css`

#### INV-17-h · What a unit scan or a ticket finds
**Commit:** `feat(scan): unit lookup, the start's units ahead, and the new refusals (INV-17-h)`

- `ScanLookup` reads a unit link (`/scan/u/<code>`) and a typed unit (B-0147-03, b-0147-3, B147-3, 147-3; batches as before) by the
  start's number and the unit's. The unit confirm: the unit code, 1 unit, "from batch B-0147", the path with "(now)", the grey-blue
  line ("B-0147 keeps 9 units. This unit goes to Finishing as a batch of its own." / "… This unit joins B-0155, already in Finishing (3
  units, 4 after)."; for the batch's last unit "This was B-0147's last unit: B-0147 moves on to Finishing." or "This unit joins B-0155,
  already in Finishing (3 units, 4 after). B-0147 then leaves Progress."), the shelf now and after at the last phase, and INV-15's
  warning for a unit moved less than 2 minutes ago.
- A ticket's confirm gains its "already ahead" line (AC-6's three forms).
- The refusals of AC-9, word for word: in stock, undone, no unit 12, no batch B-0999, not a number (new wording), not a ticket or unit
  label of the workshop (new wording, also for another workshop's code).
- `ScanConfirm` gains `kind`, `unit` and `note`; `domain.ts` changes in this commit.

**Tests**
- 1 parse dataset: the four unit forms and the five batch forms found; "B-0147-", "147-x", a foreign link refused with their sentences.
- 1 refusal dataset (every AC-9 sentence of the lookup) and 1 isolation test (another workshop's unit link and number: the unknown-code
  sentence).
- 1 confirm contract test (unit in Sewing with no sibling, with B-0155, the batch's last unit both ways, at the last phase; ticket
  ahead in another step, in the step, with In stock).

> [!example]- Files (≈6)
> - `app/Services/Production/{ScanLookup,ScanMessages,ProductionUnits}.php`, `app/Http/Controllers/ScanController.php`, `resources/js/types/domain.ts`
> - `tests/Feature/Production/{ScanUnitLookupTest,ScanLookupTest}.php`

#### INV-17-i · Moving or stocking one unit
**Commit:** `feat(scan): move a unit one step or put it in stock (INV-17-i)`

- `ScanUnit` (Action): under the production lock, the unit's batch and the unit, checks that the unit is still where the confirm saw
  it and that its next step is the same ("has moved since you scanned it", "The phases have changed since you scanned."); in fast mode
  it also refuses a unit moved less than 2 minutes ago (`recent`, so the page asks first). Then it moves one unit through INV-31's
  join rule (a target, or a batch of one split from its batch; for the batch's last unit the batch itself moves on with its number,
  or joins the target and leaves Progress), or at the last phase puts it in stock through `PutBatchInStock` as a restock of 1 unit
  (Reference = its batch, Note "From production"; "Denim Jacket was deleted, so B-0147-03 can't be put in stock."). The history entry
  names the unit.
- `ScanBatch`: a ticket whose batch holds another count than its confirm showed gives "B-0147 has changed since you scanned it: it now
  holds 6 units. Scan it again to move them on." (today it gives the "has moved" sentence).
- `POST scan/units/{unit}`: a toast when confirmed, or the fast result (moved or put in stock, its line, the step to go back to, the
  restock) as a flash for the result card.
- "Your scans today": a count, every scan of the day (up to 500 lines) with its units and, for a unit, its code; loaded as a deferred
  prop so the page can show placeholders and a retry.

**Tests**
- 1 sequence test on AC-4: B-0147-03 makes B-0155 (1, split from B-0147), -06 and -09 join it (B-0147 7, B-0155 3); the shelf,
  materials and "Can produce now" unchanged.
- 1 stock test on AC-7: shelf 0 → 1, one restock by Admin with Reference B-0155 and Note "From production"; Undo restock leaves the
  unit in stock and off Progress; INV-31's start line reads "Sewing 7 · Finishing 2 · In stock 1 of 10 started" before and after the
  Undo restock; 2 units scanned make 2 restocks.
- 1 last-unit dataset: B-0147 down to 1 unit moves on with its number, or joins B-0155 and leaves Progress.
- 1 refusal dataset: moved since, phases changed, product deleted, fast and recent, already in stock, a ticket whose count changed
  (AC-6); 1 policy dataset (guest, another workshop's unit 404); 1 scans-today test (count, units column, unit code).

> [!example]- Files (≈9)
> - `app/Actions/Production/{ScanUnit,ScanBatch,PutBatchInStock}.php`, `app/Services/Production/ScanMessages.php`, `app/Http/Controllers/{ScanUnitController,ScanController}.php` (one new), `app/Http/Requests/Production/ScanUnitRequest.php` (new)
> - `routes/web.php`, `resources/js/types/domain.ts`
> - `tests/Feature/Production/ScanUnitTest.php` (new)

#### INV-17-j · Scan page: unit confirm, refusals, your scans
**Commit:** `feat(scan): unit confirm, refusals and your scans today (INV-17-j)`

- The field ("Scan or type a batch or unit number"; phone "Or type the batch or unit number"), **Find** with its spinner, the camera
  text; the confirm for a unit (Move 1 unit to …, Put 1 unit in stock) and the ticket's "already ahead" line; each refusal in red with
  the alert icon and **Scan another**; "Couldn't load unit B-0147-04. Try again."
- **Your scans today · 4**: the Units column, the newest 10 then **Show all 37 scans**, 3 placeholder lines while loading, "Couldn't
  load your scans. Try again.", "No scan yet today.". Phone: the confirm as a bottom sheet, buttons stacked, the move button 56 px.

**Tests**
- 1 confirm dataset (unit move, unit put in stock, ticket ahead) and 1 refusal dataset (red, alert, Scan another, focus back on the
  field); 1 scans-today test (10 then all, loading, error and retry, empty).

> [!example]- Files (≈6)
> - `resources/js/pages/scan/index.tsx`, `resources/js/components/scan/{scan-confirm,scans-today}.tsx`
> - `resources/js/pages/scan/index.test.tsx`, `resources/js/components/scan/scans-today.test.tsx` (new), `resources/js/test/fixtures/scan.ts`

#### INV-17-k · Fast scanning
**Commit:** `feat(scan): Move units as soon as I scan (INV-17-k)`

- The switch row (shadcn `switch`, added with the CLI; the whole row its target), Off at first, remembered on the device (storage
  guarded, Off when it can't be read), its two help sentences, the field hint, and the announcements "Scans now move units at once." /
  "Scans now ask first.".
- On: a unit scan looks up, then moves at once unless the confirm carries a recent warning or the server answers `recent`; a ticket
  always opens its confirm. The result card under the field (under the camera on a phone): waiting, moved, put in stock (**See the
  restock**), Not moved, idle; results read politely, refusals and "Couldn't move …" as alerts; **Try again** scans the code again. The
  camera ignores the code it has just read for 3 seconds.

**Tests**
- 1 switch test (Off by default, remembered, Space and Enter, announcement); 1 fast-mode dataset (unit moves, last phase stocks, recent
  opens the confirm, ticket opens the confirm, refusal shows Not moved, error and Try again looks up again); 1 camera test (the same
  code within 3 s ignored).

> [!example]- Files (≈7)
> - `resources/js/components/ui/switch.tsx` (generated by the CLI, not edited), `resources/js/components/scan/{fast-scan-switch,scan-result-card}.tsx` (new)
> - `resources/js/pages/scan/index.tsx`, `resources/js/components/scan/camera-reader.tsx`
> - `resources/js/components/scan/fast-scan.test.tsx` (new), `resources/js/components/scan/camera-reader.test.tsx`

#### INV-17-l · Golden path in the browser, desktop and phone
**Commit:** `test(production): unit codes golden path in the browser (INV-17-l)`

- One Pest browser test: Start batch with the tick, Print unit codes, scan a unit by typing its code, a second unit joins, the last
  phase puts one in stock; then the same pages at 375 px and 320 px: no sideways scroll, controls at least 44 px.

> [!example]- Files (≈1)
> - `tests/Browser/ProductionUnitCodesTest.php` (new)

### Contract (frozen before dispatch)
Each block lands in the step named, in `resources/js/types/domain.ts`, with its Resource or controller.

- **INV-17-b** · `StartBatchFormData` gains `unit_labels: boolean` (error key `unit_labels`). `BatchesStarted` gains `unit_labels: {
  count: number; lines: { batch_id: number; codes: string; colour: string; size: string | null }[] } | null`.
  `GET progress.batches.unit-codes.show` → `UnitCodesPreview = { number: string; line: string; units: number; coded: number; note:
  string; total: string; limit: number }`. `POST progress.batches.unit-codes.store` with `{ from: number | null; to: number | null }`;
  errors `range`, `moved`; flash `unit_labels: { batch: number; from: number | null; to: number | null }`.
- **INV-17-c** · `ProgressBatch` gains `unit_codes: { coded: number; units: number } | null`. `GET progress.batches.moving` (`?units=`)
  → `{ codes: string | null }`. `UndoBatchPreview` gains `unit_codes: number`.
- **INV-17-d** · `GET progress.unit-labels` (`?batches[]=…`, or `?batch=&from=&to=`) → `PrintUnitLabelsProps = { labels: UnitLabel[];
  size: UnitLabelSize }`, `UnitLabel = { code: string; product: string; variant: string; qr: TicketQr }`, `UnitLabelSize = 'a4_24' |
  'label_50x30'`. `LabelSettingsProps` gains `unit_label_size` and `unit_label_sizes`. Route `scan.unit` = `GET scan/u/{code}`.
- **INV-17-h** · `ScanConfirm` gains `kind: 'batch' | 'unit'`, `unit: { id: number; code: string } | null` and `note: string | null` (the
  grey-blue line, written by the server); for a unit `number` is the batch it is in and `units` is 1.
- **INV-17-i** · `POST scan.units.store` with `ScanUnitFormData = { from: PhaseRef; to: PhaseRef | 'stock'; fast: boolean }`; errors
  `moved`, `phases`, `units`, `recent`; flash `scan_result: { kind: 'moved' | 'stocked'; code: string; title: string; line: string;
  phase: PhaseRef | null; restock_id: number | null; at: string }`. `ScanIndexProps.scans_today` becomes a deferred `{ count: number;
  lines: ScanToday[] }` and `ScanToday` gains `units: number` (`number` is the unit code on a unit's line).

### Decisions
- **Built on INV-31:** the start (`start_id`), the join rule and the start line with its In stock count are INV-31's (ADR-0030); this
  card only carries coded units through them, and a unit put in stock shows in that line with no change to it.
- **Codes are rows made only when asked**; a batch's other units stay a count, and a window takes coded units lowest number first,
  then the others (ADR-0031 §1, §2). The secret is 24 characters, so the link fits a small QR code at 22 mm; the QR keeps error
  correction M, like tickets.
- **Limits:** 200 units at a start with the tick, 100 labels per print, 3 seconds before the camera reads the same code again, 500
  lines in "Your scans today" (the count stays exact), lists of codes cut after 10 ("and N more").
- **The lookup stays JSON and read-only; moves are Inertia posts** (ADR-0009). Fast mode is the device's choice, and the server keeps the
  2-minute rule itself (ADR-0031 §3).
- **The server writes every sentence that lists codes or counts a start** (`UnitCodeList`, `StartLines`, the confirm's note).
- **ADR-0031** records all this; it is accepted with this Technical work.

### Order
Starts after INV-31 is delivered. Wave 1 (backend): a → b. · Wave 2: c (backend) beside e (frontend, after b's types). · Wave 3: d and h
(two backend developers, separate files) beside f (frontend, after c). · Wave 4: i (backend) beside g (frontend, after d). · Wave 5
(frontend): j, then k, then l.

### Risks
- Coded units drifting from the batch counts → one writer per move kind, and the invariant test after every kind of move.
- Two phones scanning one start at once → every write takes the production lock first, then the batches in ascending id; the unit
  is read again under the lock.
- The browser blocks a print tab opened after a save → the tab opens on the click and is pointed at the labels afterwards; the
  blocked-tab sentence otherwise.
- A QR code too dense at 22 mm on a 203 dpi printer → the 24-character secret and a module-count test; a real print on the label
  printer belongs in the click-through.
- A scanner's Enter landing on a confirm's button, or a double read in fast mode → the 3-second camera pause and the server's 2-minute
  rule; a retry is a new lookup, never a replay.
- Contract changes in five steps → each lands with its types and fixtures in one commit.
- INV-31 changes before this card starts → the steps name INV-31's services (`JoinTarget`, `StartLines`); re-read them before the
  briefs go out.
