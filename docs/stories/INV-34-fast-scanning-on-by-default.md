---
id: INV-34
title: Fast scanning on by default
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-11-17
tags:
  - story
  - variants
---

# INV-34 · Fast scanning on by default

> [!abstract] Description
> As a **workshop owner**, I want **the Scan page to move what I scan, a batch ticket or a unit label, as soon as it is scanned,
> without a confirm window, unless I choose otherwise**, so that **my team doesn't have to tap a popup after every scan**. The switch
> **Move units as soon as I scan** (INV-17) stays, but it is **On** the first time a device opens the Scan page, and it now covers
> **batch tickets** too, and a **unit label opened from the phone's own camera**. Anyone can turn it Off, and the choice is remembered
> on that device as before; Off asks first, exactly as today.
> The Scan page is drawn in [[INV-17-per-unit-qr-ui]]; this card changes what the switch does and says, and where a result shows. It
> replaces INV-17's "Off at first", "a batch ticket still asks first" and the confirm that a camera link opened, and some of the
> switch's wording.
> Doesn't add more detail to the scan log; that is INV-35.

> [!info] How it works today
> The Scan page opens with the switch **Move units as soon as I scan** at **Off** ("Off: every scan asks you to confirm first.
> Remembered on this device."). So every scan of a ticket or a unit label opens a confirm: a window on a laptop, a sheet from the
> bottom on a phone, with **Move 1 unit to Finishing** and **Not now**. Someone who wants less must find the switch and turn it On on
> every phone and computer they use; the choice is kept on that device only, not for the account or the workshop.
> Even with the switch On, only a unit label scanned on the page moves at once ("On: a unit label moves its unit at once, with no
> confirm. A batch ticket still asks first."). A batch ticket, a unit moved less than 2 minutes ago, and any ticket or unit label
> opened from the phone's own camera as a link still open the confirm, so a workshop that doesn't print unit codes sees the popup on
> every scan.

## Acceptance criteria

Today is 17 Nov 2026. The workshop's phases are **Sewing** and **Finishing**. B-0147 (Denim Jacket · Indigo S, 7 units, in Sewing, units
B-0147-01 to B-0147-10 coded, 3 of them already moved on) and B-0155 (3 units of its start, in Finishing) are on Progress. The shelf
for Denim Jacket Indigo S reads 0.

- [x] **AC-1 · On the first visit.** On a device where nobody has used the switch, the Scan page opens with the switch row reading
  **Move units as soon as I scan**, the pill **On** and the help sentence "On: a ticket or a unit label moves at once, with no
  confirm. Remembered on this device.". The field hint reads "A scanner works like typing. Each ticket or unit label moves at once.".
  With the switch Off the help sentence and the hint are today's ("Off: every scan asks you to confirm first. Remembered on this
  device." and "A scanner works like typing. Each ticket or unit label opens its move to confirm."). ✅ 2026-11-20 · 335c49f
- [x] **AC-2 · A unit label moves at once.** On that device, scanning or typing B-0147-04 moves the unit with no confirm window: the
  result card shows "Moving B-0147-04 …", then **B-0147-04 moved to Finishing** and "1 unit · Denim Jacket · Indigo · S · joined batch
  B-0155 (now 4 units)". A unit in the last phase (B-0147-03 in Finishing) is put in stock at once: **B-0147-03 put in stock** and
  "1 unit · Denim Jacket · Indigo · S · Indigo S goes from 0 to 1", with the links **See the restock** and "Wrong unit? Undo the
  restock.", both opening that restock, where **Undo restock** is. The field is empty and ready for the next scan. ✅ 2026-11-20 · 335c49f
- [x] **AC-3 · A ticket moves its whole batch at once.** Scanning or typing B-0147 (7 units, Sewing) moves all 7 units with no confirm
  window: "Moving B-0147 …", then **B-0147 moved to Finishing** and "7 units · Denim Jacket · Indigo · S · joined batch B-0155 (now 10
  units)", the time, and the link "Wrong batch? Move it back on Progress › Finishing.". A ticket at the last phase (B-0155, 10 units)
  puts its units in stock at once: **B-0155 put in stock**, "10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10" and
  **See the restock**, which lists one restock of 10 units, Reference "B-0155", Note "From production". Beside it is the link "Wrong batch? Undo the restock.", which opens the same
  restock, where **Undo restock** is (the batch itself doesn't come back to Progress, and its materials stay used). A ticket for a batch of 1 unit
  reads "1 unit". The field hint, the idle line and the refusals read as for a unit; the idle line is "Ready. Scan the next ticket or
  unit label." and a refusal titled "Not moved" keeps its sentence (for example "B-0147 was put in stock on 17 Nov 2026. Nothing left
  to do."). ✅ 2026-11-20 · 335c49f
- [x] **AC-4 · Still asks when a second scan could be a mistake.** With the switch On, a ticket or a unit that was moved less than 2
  minutes ago opens the normal confirm instead of moving again, with the warning "B-0147 moved to Finishing 12 seconds ago (Admin).
  Scanning again moves it on to Put in stock." and the line "\"Move units as soon as I scan\" is on, but this was just moved, so
  Invory asks first.", in that order: the warning first, then the line about the switch, then the note about the batch. Nothing moves until the confirm's main button (**Put 7 units in stock**, for example) is pressed; **Not now** moves nothing. The
  confirm opens with the keyboard on its title, so a scanner's Enter does not press its buttons, and a scan made while it is open is not
  applied; only a tap, or Enter on a button the person chose, moves anything. The line about the switch is a plain muted sentence under
  the warning, not a box. At 375 px wide and 667 px high the title, the warning and both buttons are in view; the middle of the confirm
  scrolls if it needs to. A scan
  that finds a batch changed meanwhile keeps today's refusals ("B-0147 has changed since you scanned it: it now holds 6 units. Scan it
  again to move them on."). ✅ 2026-11-20 · 335c49f
- [x] **AC-5 · A link from the phone's own camera.** With the switch On, opening a unit label's or a ticket's QR link from the phone's
  own camera (signed in; otherwise sign in first and come straight back) does not open a confirm: the Scan page moves it at once, a
  toast reads "Scanned B-0147-04." (for a ticket, "Scanned B-0147."), and the result card shows the outcome as in AC-2 and AC-3 (moved,
  put in stock, or "Not moved" with its sentence). The toast never replaces the card, which stays the one place for the outcome. The toast is neutral in tone (information, not a
  success), so it doesn't contradict a "Not moved" card beside it.
  Reloading or going back to that page does not move it again: it is a unit or ticket moved less than 2 minutes ago, so AC-4 applies.
  With the switch Off the link opens the confirm, as today. ✅ 2026-11-20 · 335c49f
- [x] **AC-6 · A choice already made is kept.** On a device where someone already turned the switch Off, it still opens Off, with a
  confirm after every scan, ticket or unit label. On a device where it was turned On, it stays On. Turning it Off or On on any device
  is remembered there after the page is closed and opened again, and announced: "Scans now ask first." / "Scans now move units at
  once.". In a private window or with storage blocked, the Scan page opens On for that visit, the switch still works until the page is
  left, and nothing breaks. ✅ 2026-11-20 · 335c49f
- [x] **AC-7 · A mistaken scan can be corrected.** After a unit or a batch moved at once, its result card keeps the link "Wrong unit?
  Move it back on Progress › Finishing." (a batch: "Wrong batch? …") and the scan is listed in **Your scans today**. The way back is
  **Move back** on Progress and, for what was put in stock, **Undo restock** in Restocks, exactly as today. Only the newest outcome
  shows on the card; the earlier ones are in Your scans today. Turning the switch On or Off does not remove a result card or its
  links; only the "Ready. Scan the next ticket or unit label." line goes. ✅ 2026-11-20 · 335c49f
- [x] **AC-8 · A scan in a hurry is never lost.** With the switch On, a second scan made while the first is still moving waits its
  turn and moves after it, in the order scanned; no scan is dropped or replaced. A move may wait for the "Your scans today" list to
  finish loading, but for about 5 seconds at most; then it is sent anyway. If its result card then doesn't show, the card reads
  "B-0147-04 may have moved. Check Your scans today." (for a ticket, "B-0147 may have moved. Check Your scans today."). ✅ 2026-11-20 · 335c49f

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 5 commits
> Tech-lead · 2026-11-19 · approved 2026-11-19 · delivered 2026-11-20
> Why complex: a new column on the move history, a changed contract on the Scan page (a ticket posts `fast` and gets a result card,
> the page learns which code a link opened), and the rule that stops a reload from moving twice. Size: about **840 lines**, a third of
> them tests (M). Design record: [ADR-0032](../adr/0032-fast-scanning-by-default.md), amending ADR-0031 §3.

### In short
The switch keeps living on the device, but now reads On unless that device saved Off. A ticket goes through the same "at once" path a
unit label already has: the page posts it without a confirm and the server answers with the result card. The server's 2-minute rule
then covers tickets as well as units, and it needs one new fact to be right: whether a batch **itself** moved, or only received units
that joined it (B-0155 after B-0147 joined it was not "moved 12 seconds ago"). So the move history records what each move did. A QR link
opened from the phone's camera stays a read-only page; the page itself posts the move once after it loads, so a reload or a back visit
meets the 2-minute rule and asks first instead of moving again. Backend first, then the page, then the browser test.

### Steps

| Step         | What it does                              | Proves                             | Lane         | Who                | Size       |
| ------------ | ----------------------------------------- | ---------------------------------- | ------------ | ------------------ | ---------- |
| **INV-34-a** | A batch's own moves told apart from joins | AC-4                               | CRITICAL     | Backend            | ~120 lines |
| **INV-34-b** | A ticket moves at once on the server      | AC-3, AC-4, AC-5                   | CRITICAL     | Backend + Frontend | ~260 lines |
| **INV-34-c** | The switch On at first, tickets at once   | AC-1, AC-2, AC-3, AC-4, AC-6, AC-7 | CRITICAL     | Frontend           | ~220 lines |
| **INV-34-d** | A camera link moves on arrival            | AC-5                               | CRITICAL     | Frontend           | ~120 lines |
| **INV-34-e** | Golden path in the browser                | AC-1, AC-3, AC-5, AC-6             | NON-CRITICAL | Frontend           | ~120 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green; a and b also run
`composer test:pgsql`. The commits merge in the table's order.

#### INV-34-a · A batch's own moves told apart from joins
**Commit:** `feat(scan): record what a move did, and warn only about a batch's own moves (INV-34-a)`

- `production_batch_moves.outcome`, nullable: `moved` (the whole batch changed step, keeping its number), `split` (a new batch was split
  off) or `joined` (the units joined the row's batch); a CHECK on PostgreSQL. Start, Put in stock and Undo rows, and older rows, have
  none; no backfill (the rule looks back 2 minutes only).
- `MoveBatch` writes it on every move, from a window or a scan; what it returns stays as it is.
- `ScanLookup`: a ticket's warning reads only the batch's own `moved` rows, on or back, so B-0155 after B-0147 joined it carries no
  warning. A unit's warning is unchanged. This also corrects the warning of a ticket's confirm with the switch Off.
- The tech-lead writes in this commit: ADR-0032 accepted and its appendix applied to the costing skill.

**Tests**
- 1 schema test (PostgreSQL): an unknown outcome refused.
- 1 dataset on moves: whole move (`moved` on the batch), part (`split` on the new batch), join (`joined` on the target).
- 1 warning dataset: B-0147 moved itself 12 seconds ago (AC-4's sentence), B-0155 that only received B-0147's units (none), a move 2
  minutes and 1 second old (none), a unit scanned out of B-0147 (none for the ticket B-0147).

> [!example]- Files (10)
> - `.claude/skills/invory-costing-domain/SKILL.md`, `docs/adr/0032-fast-scanning-by-default.md`
> - `app/Enums/ProductionBatchMoveOutcome.php` (new), `app/Models/ProductionBatchMove.php`, `app/Actions/Production/MoveBatch.php`, `app/Services/Production/ScanLookup.php`
> - `database/migrations/2026_11_19_100000_add_outcome_to_production_batch_moves.php` (new; re-check the date before the brief)
> - `tests/Feature/Production/{ProductionSchemaTest,MoveBatchTest,ScanTest}.php`

#### INV-34-b · A ticket moves at once on the server
**Commit:** `feat(scan): a ticket moves at once in fast mode, with its result card (INV-34-b)`

- `POST scan/batches/{batch}` takes `fast` like a unit's post. In fast mode, after today's checks under the locks, a batch that moved
  itself less than 2 minutes ago is refused (`recent`, nothing moves); otherwise it moves or is put in stock as today and the answer is
  the result card's data as a flash, not a toast. Without `fast` nothing changes.
- The result of a ticket, written by the server: "B-0147 moved to Finishing" with "7 units · Denim Jacket · Indigo · S · joined batch
  B-0155 (now 10 units)"; "B-0155 put in stock" with "10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10" and its
  restock; "1 unit" for a batch of one; a batch that moves on alone reads "7 units · Denim Jacket · Indigo · S". Unit results stay word for
  word; every result says whether it is a unit's or a batch's (for "Wrong unit?" / "Wrong batch?").
- A page opened from a link also gets the code it stands for ("B-0147-04", "B-0147"), whether it can move or not; none on `/scan` or
  for a code not found. It names the toast of INV-34-d.
- `domain.ts` changes in this commit, and the frontend developer's ripple lands in the same commit: the confirm's ticket post sends
  `fast: false`, the fixtures gain the new fields. The page behaves as before.

**Tests**
- 1 fast ticket dataset: AC-3's B-0147 joining B-0155 (title, line, step, no toast); B-0155 putting 10 in stock (one restock of 10,
  Reference "B-0155", Note "From production", shelf 0 → 10); a batch of 1; B-0155 scanned straight after B-0147 joined it moves.
- The refusal dataset grows: fast and moved itself 12 seconds ago (`recent`, AC-4's sentence, nothing moved); the same without
  `fast` moves (the confirm was pressed); "has changed since you scanned it: it now holds 6 units" in fast mode.
- 1 contract test: the link's code on a unit link, a ticket link and a refusal link; none for an unknown code and on `/scan`.

> [!example]- Files (13)
> - `app/Actions/Production/{ScanBatch,ScanUnit}.php`, `app/Services/Production/{ScanMessages,ScanLookup}.php`
> - `app/Http/Controllers/{ScanBatchController,ScanController}.php`, `app/Http/Requests/Production/ScanBatchRequest.php`
> - `resources/js/types/domain.ts`, `resources/js/components/scan/scan-confirm.tsx`
> - `resources/js/components/scan/fast-scan.test.tsx`, `resources/js/pages/scan/index.test.tsx` (their inline `ScanResult` / props data)
> - `tests/Feature/Production/{ScanTest,ScanUnitTest}.php`

#### INV-34-c · The switch On at first, tickets at once
**Commit:** `feat(scan): Move units as soon as I scan is On at first and covers tickets (INV-34-c)`

- The switch reads On unless the device saved Off; storage that can't be read gives On, and the switch still works for the visit. It
  keeps saving `on` / `off` under `invory.scan.fast`, with today's announcements.
- AC-1's On sentence and field hint, and the idle line "Ready. Scan the next ticket or unit label."; Off keeps today's.
- With the switch On, any confirm without a warning moves at once, a ticket included (its post carries what its confirm showed and
  `fast`). A warning, or the server's `recent`, opens the confirm with "\"Move units as soon as I scan\" is on, but this was just
  moved, so Invory asks first.", for a ticket and a unit.
- The result card: "Moving B-0147 …", the batch's result, "Wrong batch? Move it back on Progress › Finishing.", **See the restock**;
  "Not moved" and its sentence for a ticket's refusal.

**Tests**
- 1 switch dataset: nothing saved (On, AC-1's sentences), Off saved (Off, today's), storage that throws (On, the switch still toggles),
  announcements.
- The fast dataset grows: a ticket moves (AC-3's card and Wrong batch link), a ticket put in stock (See the restock), "1 unit", a
  ticket's warning or `recent` (the confirm with the new line, Not now moves nothing), a ticket's refusal (Not moved), the idle line.
- The existing tests that open a confirm turn the switch Off first, through one shared helper.

> [!example]- Files (6)
> - `resources/js/components/scan/{fast-scan-switch,scan-result-card}.tsx`, `resources/js/pages/scan/index.tsx`
> - `resources/js/components/scan/fast-scan.test.tsx`, `resources/js/pages/scan/index.test.tsx`, `resources/js/test/fixtures/scan.ts` (new: the switch helper)

#### INV-34-d · A camera link moves on arrival
**Commit:** `feat(scan): a QR link from the phone's camera moves at once (INV-34-d)`

- Opened from a link with the switch On: a confirm with no warning is posted once, the link is replaced in the browser's history by
  the Scan page, the toast "Scanned B-0147-04." (a ticket: "Scanned B-0147.") shows, and the card goes from "Moving … " to the result
  or to "Not moved". A link to something that can't move shows the toast and "Not moved" with its sentence; a link to a code that isn't
  the workshop's shows only "Not moved" with today's sentence, no toast. A confirm with a warning opens the confirm, with no post and no
  toast. With the switch Off: the confirm, as today.
- One post per visit: a re-render or React's double start in development never posts twice; **Try again** looks the code up again,
  never posts again.

**Tests**
- 1 arrival dataset: unit link (one post, toast, card), ticket link, refusal link (toast, Not moved), link with a warning (confirm, no
  post), switch Off (confirm, no toast, no post); rendered in React's strict mode, still one post.

> [!example]- Files (3)
> - `resources/js/pages/scan/index.tsx`, `resources/js/components/scan/use-link-arrival.ts` (new, if the page grows past ~400 lines)
> - `resources/js/pages/scan/index.test.tsx`

#### INV-34-e · Golden path in the browser
**Commit:** `test(scan): fast scanning by default in the browser (INV-34-e)`

- INV-17's browser golden path runs as a first visit, switch On: a unit typed moves at once, a ticket moves at once and joins, the last
  phase puts in stock with **See the restock**; a unit link opened directly moves with its toast, and reloading it asks first with
  AC-4's sentence. Turning the switch Off survives a reload and brings the confirm back. The 375 px and 320 px checks stay.

> [!example]- Files (1)
> - `tests/Browser/ProductionUnitCodesTest.php`

#### INV-34-f · Fix round after acceptance (D-39, 2026-11-20)
**Commit:** squashed into INV-34's feature commit.

- Turning the switch On or Off keeps a result card and its links; only the idle line goes (AC-7).
- The camera link's toast "Scanned …" is an information toast, not a success (AC-5).
- Scans in a hurry go through one queue, one at a time, in the order scanned: each is looked up and moved before the next starts,
  so no request can take another move's result. A move waits for "Your scans today" to finish loading for 5 seconds at most, then
  goes anyway; a move sent whose result doesn't arrive reads "B-0147-04 may have moved. Check Your scans today." (AC-8). The queue
  pauses while a confirm is open and goes on when it closes. INV-36 (the server side of the lost flash) is not needed for this.
- The just-moved confirm shows the warning, then the switch line, then the batch note (AC-4): the switch line becomes its own part
  of the confirm instead of being added to the note.
- Beside **See the restock**: "Wrong unit? Undo the restock." / "Wrong batch? Undo the restock.", both to that restock (AC-2, AC-3).
- Second round (D-40, AC-4): the just-moved confirm (switch On, with a warning) opens with the keyboard on its title, not on the move
  button, so a scanner's Enter presses nothing; other confirms keep their first focus. A scan made while any confirm is open is
  dropped, never held; scans already waiting before it opened keep AC-8's turn. The switch line is a plain muted sentence. The
  confirm is capped to the screen and only its middle scrolls, so at 375 × 667 the title, the warning and both buttons stay in view.

**Tests**
- Toggling keeps a done card (and its links) and drops the idle line; the toast's tone; two quick scans both move in order; a read
  that never finishes (the move goes after 5 seconds, fake timers); the "may have moved" sentence for a unit and a ticket; the
  order of the confirm's parts; the two undo links. The browser golden path is re-run.

> [!example]- Files (8)
> - `resources/js/pages/scan/index.tsx`, `resources/js/components/scan/{use-link-arrival.ts,use-scan-queue.ts,scan-result-card.tsx,scan-confirm.tsx}` (`use-scan-queue.ts` new: the one queue)
> - `resources/js/pages/scan/index.test.tsx`, `resources/js/components/scan/fast-scan.test.tsx`
> - `tests/Browser/ProductionUnitCodesTest.php` (D-40: the 375 × 667 check of the just-moved confirm)

### Contract (frozen before dispatch)
All in INV-34-b, in `resources/js/types/domain.ts`. No new route.

- `ScanBatchFormData` gains `fast: boolean`; `POST scan.batches.store` errors gain `recent`. With `fast: true` it flashes `scan_result`
  instead of a toast; with `fast: false` it is today's.
- `ScanResult` gains `subject: 'unit' | 'batch'`; `code` is the unit code or the batch number; `title` and `line` stay server-written.
- `ScanIndexProps` gains `scanned: string | null`: the code a link opened ("B-0147-04", "B-0147"), whether it can move or not; `null`
  on `scan.index` and for a code not found.

### Decisions
- **The device keeps the choice** (`invory.scan.fast`): On unless it saved Off. No account or workshop setting (ADR-0032 §1).
- **The server keeps the 2-minute rule for tickets** as it does for units; the page never decides it alone (ADR-0032 §2).
- **"The batch moved" means the batch itself changed step**: a new `outcome` on the move history; a batch that only received joined
  units is not "just moved", in fast mode or in the confirm's warning (ADR-0032 §3). A from-batch key on every move was rejected as
  more than this rule needs.
- **A camera link never moves on its GET**: a link preview or a history restore would move units. The page posts once after it loads
  and replaces the link in history; the server's rule is the real guard (ADR-0032 §4).
- **Settled with the approval (2026-11-19):** a batch that moves on alone reads "7 units · Denim Jacket · Indigo · S"; no "Scanned …"
  toast when a link opens the confirm, nor for a code that isn't the workshop's (only "Not moved"); the confirm's warning stops showing
  for a batch that only received joined units, with the switch Off too; step a applies ADR-0032's appendix to the costing skill.

### Order
Wave 1 (backend): a. · Wave 2: b (backend, then the frontend's ripple in the same commit). · Wave 3 (frontend): c, then d. · Wave 4
(frontend): e.

### Risks
- Tests that assumed Off at first, or units only → one shared helper turns the switch Off where a test is about the confirm; a grep for
  the storage key and "still opens the confirm for a batch ticket" before c is reviewed.
- A link posting twice (React's double start, a re-render, a back visit) → one post per visit, history replaced, and the server's
  2-minute rule behind it.
- A whole batch moved by a stray scan → AC-7's way back (Move back, Undo restock) and the 2-minute rule; accepted by the card.
- The contract ripple breaking the frontend's types between commits → b lands as one commit with its fixtures.
- Two phones scanning one ticket → today's production lock: the second gets "has moved" / "joined batch" or `recent`.
