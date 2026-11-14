---
id: INV-31
title: Every move joins its start's batch
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-11-13
tags:
  - story
  - variants
---

# INV-31 · Every move joins its start's batch

> [!abstract] Description
> As a **workshop owner**, I want **units moving into a phase to join the batch that is already there for the same start**, instead
> of always making a new one, so that **Progress doesn't fill up with scattered batches from the same start, and I can see at a
> glance where a start's units are**. A **start** is one batch as **Start batch** made it, with every batch its units were later
> split into (always one product, one colour and one size).
> This carves out one part of per-unit QR codes (**INV-17**) that changes how every move on Progress behaves, with or without a QR
> code, so it is built and accepted on its own first. It adds nothing about QR codes, unit labels or scanning a single unit — that
> stays in **INV-17**, built next on top of this.
> The screens are already drawn in [[INV-17-per-unit-qr-ui]]: the batch card's **Split from …** line and start line, the new note in
> the Move windows, and the ticket's refusal message. Nothing new is designed for this card, so it points at that UI card instead of
> one of its own.

> [!info] How it works today
> Moving part of a batch always makes a new batch, even when a batch of the same start is already sitting in the phase it moves to.
> Example: B-0147 (10 units of Denim Jacket Indigo S, in Sewing since 3 Nov 2026) moves 3 units to Finishing: they become **B-0155**,
> a batch of its own. Moving 2 more later makes **B-0156**. Finishing then holds two batches, both from B-0147, with nothing on
> screen showing they are related.
> The **Move to …** window shows no note about what will happen; the only word of it comes from the toast afterwards: "4 units of
> Denim Jacket · Indigo M moved to Finishing. Batch B-0149 was split: the units moved are on B-0155." The printed ticket already
> shows "Split from B-0149" (INV-15), but the batch card on Progress doesn't; nothing on screen sums up where a start's units are
> once they are spread over more than one phase or partly put in stock, and nothing joins two batches of the same start that land in
> the same phase.

## Acceptance criteria

Today is 6 Nov 2026. The workshop's phases are **Sewing** and **Finishing**. The examples use these batches (the next free batch
number is B-0155):

| Batch  | Product · colour · size | Units | Phase      | Started    |
| ------ | ------------------------ | ----- | ---------- | ----------- |
| B-0147 | Denim Jacket · Indigo S  | 10    | Sewing     | 3 Nov 2026  |
| B-0149 | Denim Jacket · Indigo M  | 6     | Sewing     | 4 Nov 2026  |
| B-0153 | Denim Jacket · Indigo M  | 3     | Finishing  | 4 Nov 2026  |
| B-0150 | Denim Jacket · Indigo M  | 4     | In cutting | 5 Nov 2026  |

B-0153 was split from B-0149 on 5 Nov 2026.

- [x] **AC-1 · A move joins a batch of the same start already in the phase.** ✅ 2026-11-14 · 88ad89a, 0cc198a, 2a7da95, eb40a9f
  A start never has two batches in the same phase.
  Units moving there by a ticket scan, or by **Move to …** / **Move back to …** on Progress, **join** the batch already there, which
  keeps its number; only when nothing of the start is in that phase do the units become a batch of their own, as today.
  - **Moving to Finishing on B-0149 (6 units in Sewing), typing 2 units:** the window shows a new grey-blue note, where today it shows
    none: "These 2 units join batch B-0153, already in Finishing (3 units, 5 after). 4 stay on B-0149." After confirming, B-0149
    holds 4 units in Sewing, B-0153 holds 5 in Finishing, and no new batch is made. The toast reads "2 units of Denim Jacket ·
    Indigo M moved to Finishing and joined batch B-0153."
  - **Moving all 6 units of B-0149 to Finishing instead:** the note reads "These 6 units join batch B-0153, already in Finishing (3
    units, 9 after)." (no "stay on" sentence, since none remain). After confirming, B-0149 leaves Progress for good and B-0153 holds
    9 units.
  - **Moving 1 unit of B-0153 back to Sewing:** joins B-0149 the same way: "This unit joins batch B-0149, already in Sewing (6
    units, 7 after)."
  - **Nothing of the start in the destination phase:** moving 3 of B-0147's 10 units to Finishing (nothing of B-0147's start is
    there) keeps today's rule: the note reads "Moving part of a batch splits it: the 3 units moved get their own batch and ticket; 7
    stay on B-0147." (also new on screen; today's window shows no note). B-0147 keeps 7 units in Sewing, and the 3 moved units
    become batch B-0155 in Finishing since today, as today. The toast is unchanged: "3 units of Denim Jacket · Indigo S moved to
    Finishing. Batch B-0147 was split: the units moved are on B-0155."
  - **Two batches of the same start already side by side.** If B-0155 and B-0156 (both split from B-0147 before this change) already
    sit together in Finishing, they are left as they are — nothing merges them automatically — and the next units moved into
    Finishing from B-0147's start join B-0155, the lower number (the note and the toast name B-0155).
  - **The All phases view** counts units the same way whichever paper moved them, and a joined batch counts as one batch in "units
    in N batches".

- [x] **AC-2 · A ticket's units have all moved on.** ✅ 2026-11-14 · 88ad89a, 0cc198a
  Scanning B-0149's ticket after its 6 units have all joined B-0153 refuses the
  move: "B-0149 has no units left: they joined batch B-0153. Scan the ticket of B-0153 instead." If B-0153's units have since all
  been put in stock, the message instead reads "B-0149 was put in stock on 6 Nov 2026. Nothing left to do." (following the chain to
  wherever the units ended up, however many batches it passed through).

- [x] **AC-3 · Progress shows where a start's units are.** ✅ 2026-11-14 · 2a7da95, eb40a9f
  A batch card on Progress (and its phone card) shows, under its number:
  On the phone card, **Split from …** and the start line are each a full-width row, as its board shows, never squeezed beside the
  batch number.
  - **Split from …**, when the batch was split off another: B-0155, split from B-0147, shows "Split from B-0147" (already true of
    the printed ticket since INV-15; this adds it to the Progress card too).
  - A grey **start line**, when a start's units are not all in one place (spread over more than one phase, or partly put in stock
    already): both B-0147 (7 units) and B-0155 (3 units, after the move in AC-1's fourth example) show "Sewing 7 · Finishing 3 of 10
    started" (phase order, **In stock** always last; two lines at most, with the full text available as a tooltip). A start sitting
    in one phase only, with nothing in stock yet, shows no such line.
  - **In stock.** Units of the start already put in stock (through today's **Put in stock** on Progress, whichever of its batches
    they came from) are counted too. Putting 1 of B-0153's 3 units in Finishing in stock (B-0149 holds 6 in Sewing, B-0153 keeps 2 in
    Finishing) makes the line read "Sewing 6 · Finishing 2 · In stock 1 of 9 started". **Undo restock** on it doesn't lower the
    count: the unit still doesn't come back to Progress, so it still counts as having left production.
  - **Units undone In cutting** (Undo batch) drop out of the breakdown — they are nowhere now — but "of N started" still counts
    them: a start of 12 where 2 units were undone before reaching Sewing reads "Sewing 7 · Finishing 3 of 12 started" (7 + 3 = 10;
    the 2 undone units are not named on the line).

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 4 commits
> Tech-lead · 2026-11-13 · approved 2026-11-14 · delivered 2026-11-14
> Why complex: changes how every move of INV-5 works, adds a column and a batch status to production (a migration with a backfill),
> and changes the data the Progress page receives. Size: about **1,080 lines** of production code (M). Design record:
> [ADR-0030](../adr/0030-starts-and-joining-moves.md) (§1 the start, §2 joining, §3 what Progress reads).

### In short
Behind the screen, every batch learns which **start** it belongs to: the batch Start batch made, recorded once and for good, and
filled in for the batches that exist today by following who was split from whom. Every move (a window on Progress or a ticket scan)
then looks for a batch of the same start already in the step it goes to and **adds its units to that batch**; only when there is none
does it move or split as today. A batch emptied that way is marked "joined" and leaves Progress, and its ticket names the batch that
holds its units now. Last, Progress receives what it needs to say so: who a batch was split from, where its start's units are (each
phase, and how many are already in stock), and which batch a move would join, and the Move windows show the note before anything
moves.

### Steps

| Step         | What it does                                     | Proves     | Lane     | Who      | Size       |
| ------------ | ------------------------------------------------ | ---------- | -------- | -------- | ---------- |
| **INV-31-a** | Starts and joined batches in the database        | AC-1, AC-2 | CRITICAL | Backend  | ~200 lines |
| **INV-31-b** | Every move joins its start's batch               | AC-1, AC-2 | CRITICAL | Backend  | ~300 lines |
| **INV-31-c** | What Progress tells of a start                   | AC-1, AC-3 | CRITICAL | Backend  | ~280 lines |
| **INV-31-d** | Split from, start line and join note on Progress | AC-1, AC-3 | CRITICAL | Frontend | ~300 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green; steps a, b and c also
run `composer test:pgsql`. Step c changes `domain.ts`: the frontend fixtures that read `ProgressBatch` are updated in the same commit.
The commits merge in the table's order.

#### INV-31-a · Starts and joined batches in the database
**Commit:** `feat(production): every batch knows its start, and a batch can be joined (INV-31-a)`

- `production_batches.start_id` (the first batch of the start; itself for a batch made by Start batch), backfilled in the migration by
  following `split_from_id` in id order; restrict, indexed with the workshop, status and phase for the join lookup. It stays nullable
  in the database (a row's own id exists only after its insert): the model writes it right after the insert, in the same transaction.
- `production_batches.joined_into_id` (nullable, restrict) and the status `joined` (enum case, label, PostgreSQL CHECK); the workshop
  composite keys on PostgreSQL for both new columns.
- `StartBatch` sets `start_id` on every batch it makes; `MoveBatch`'s split copies it. `ProductionBatch::start()` and `joinedInto()`;
  the factory sets the start.
- The migration is dated after INV-21's (`2026_11_14_100000`). The dev database `laravel` is never migrated by a developer.
- The tech-lead writes in this commit: ADR-0030's appendix applied to the costing skill, and `docs/ARCHITECTURE.md`.

**Tests**
- 1 migration test: a start split three times (B-0147 → B-0155 → B-0158) gets one start on all three; batches made by Start batch are
  their own start.
- 1 PostgreSQL schema dataset: a start or a joined target of another workshop, an unknown status: refused; `joined` accepted.

> [!example]- Files (≈9)
> - `.claude/skills/invory-costing-domain/SKILL.md`, `docs/adr/0030-starts-and-joining-moves.md`, `docs/ARCHITECTURE.md`
> - `app/Enums/ProductionBatchStatus.php`, `app/Models/ProductionBatch.php`, `app/Actions/Production/{StartBatch,MoveBatch}.php`
> - `database/migrations/2026_11_14_100000_add_starts_and_joins_to_production_batches.php` (new), `database/factories/ProductionBatchFactory.php`
> - `tests/Feature/Production/ProductionStartsSchemaTest.php` (new)

#### INV-31-b · Every move joins its start's batch
**Commit:** `feat(production): units moved join the batch of their start already in that step (INV-31-b)`

- `JoinTarget` (service): the in-production batch of the start in the step moved to, lowest number, not the batch moved; none for Put
  in stock (ADR-0030 §2).
- `MoveBatch` (window moves and, through `ScanBatch`, ticket scans): with a target, the target gains the units and keeps its number and
  its "since" day; a whole batch that joins becomes `joined` with `joined_into_id`, no phase, its last count kept. Without one, as
  today. All under the production lock, then the batch, then the target.
- The join toast: "2 units of Denim Jacket · Indigo M moved to Finishing and joined batch B-0153."; the split toast unchanged.
- `ScanLookup` refuses the ticket of a joined batch: "B-0149 has no units left: they joined batch B-0153. Scan the ticket of B-0153
  instead.", following `joined_into_id` to the batch that holds the units now, however many it passed through; when that batch was put
  in stock, its sentence "B-0149 was put in stock on 6 Nov 2026. Nothing left to do." with that batch's date.
- The INV-5 and INV-15 tests that expected a second batch in one step are rewritten to the new rule.

**Tests**
- 1 move dataset on AC-1's batches: 2 of B-0149 join B-0153 (5 after, 4 stay), all 6 join (B-0149 `joined`, B-0153 9), 1 of B-0153 back
  to Sewing joins B-0149 (7), 3 of B-0147 with nothing of its start in Finishing (INV-5's split, B-0155 new, unchanged toast), two old
  siblings in Finishing (joins B-0155, the lower number), a whole batch with no sibling keeps its number.
- 1 ticket test (AC-2): a ticket scan of a whole batch joins; the ticket of B-0149 after it joined gives the "no units left" sentence;
  after B-0153 went in stock, the stock sentence; a chain of two joins names the last holder.
- 1 undo test: units moved back into In cutting join the batch there, and Undo batch on it gives back INV-5's figures for all the units
  it holds.

> [!example]- Files (≈8)
> - `app/Services/Production/{JoinTarget,ProductionMessages,ScanLookup,ScanMessages}.php`, `app/Actions/Production/{MoveBatch,ScanBatch}.php`
> - `tests/Feature/Production/{JoinMovesTest,MoveBatchTest,ScanBatchTest}.php`

#### INV-31-c · What Progress tells of a start
**Commit:** `feat(production): split from, the start line and join targets on Progress (INV-31-c)`

- `StartLines` (service): for the starts of one page, one grouped query: units in production per step, units put in stock (the sum of
  the Stock entries of every batch of the start) and units started (the start's Start entry). It writes "Sewing 6 · Finishing 2 · In
  stock 1 of 9 started": steps in path order, **In stock** last; nothing when every unit is in one step and none is in stock. An Undo
  restock doesn't lower In stock (the Stock entries stay); undone units are in no step but stay in "of N started" (ADR-0030 §3).
- `ProgressBatch` gains `split_from`, `start_line` and `joins` (the batch of its start in the next and the previous step, with its
  units), read for the page's batches at once; `domain.ts` changes in this commit.

**Tests**
- 1 start-line dataset: one step (none), "Sewing 7 · Finishing 3 of 10 started", 1 of B-0153's units put in stock ("Sewing 6 ·
  Finishing 2 · In stock 1 of 9 started"), the same after Undo restock (unchanged), one step with some in stock (a line), a start of 12
  with 2 units undone ("… of 12 started"), 12 phases in path order.
- 1 contract test on the phase view (`assertInertia`, one row), 1 N+1 test on a page of 25 batches from 10 starts, and the All phases
  card counting a start joined in one step as one batch.

> [!example]- Files (≈7)
> - `app/Services/Production/{StartLines,ProgressBook}.php`, `app/Http/Resources/ProgressBatchResource.php`, `resources/js/types/domain.ts`
> - `resources/js/test/fixtures/production.ts`
> - `tests/Feature/Production/{ProgressStartLineTest,ProgressIndexTest}.php`

#### INV-31-d · Split from, start line and join note on Progress
**Commit:** `feat(production): show where a start's units are and say when a move joins (INV-31-d)`

- The batch cell and the phone card: **Split from B-0147** and the grey start line, two lines at most with the full text in the
  cell's tip.
- The Move to and Move back to windows, following the typed number: "These 2 units join batch B-0153, already in Finishing (3 units, 5
  after). 4 stay on B-0149." (the last sentence dropped when all move; one unit: "This unit joins batch B-0149, already in Sewing (6
  units, 7 after).") or "Moving part of a batch splits it: the 3 units moved get their own batch and ticket; 7 stay on B-0147." (new on
  screen); no note for a whole batch that just moves.

**Tests**
- 1 cell test (split from, start line, neither) and 1 move-window dataset: part joins, all join, one unit joins, part splits, whole
  move (no note).

> [!example]- Files (≈5)
> - `resources/js/components/production/{phase-view,move-batch-dialog,progress-product-card}.tsx`
> - `resources/js/components/production/move-batch-dialog.test.tsx` (new), `resources/js/pages/progress/index.test.tsx`

### Contract (frozen before dispatch)
- **INV-31-c** · `ProgressBatch` (in `resources/js/types/domain.ts`, with `ProgressBatchResource`) gains `split_from: string | null`
  ("B-0147"), `start_line: string | null` ("Sewing 6 · Finishing 2 · In stock 1 of 9 started"; null when every unit is in one step and
  none is in stock) and `joins: {
  forward: BatchJoin | null; back: BatchJoin | null }` with `BatchJoin = { number: string; units: number }` (forward is null at the
  last phase, where the move is Put in stock). No route changes; the join toast and the refusal travel in today's flash and lookup.

### Decisions
- **A start is stored** (`start_id`), not worked out from the chain of splits on every page (ADR-0030 §1).
- **The batch already in the step keeps its number and its "since" day**; a batch emptied by a join is `joined`, never deleted, and
  its ticket points onward through `joined_into_id` (ADR-0030 §2).
- **The server writes the start line** (`StartLines`); the page writes only the join and split notes from the batch numbers and units
  it receives, as it already writes the window's other sentences.
- **In stock on the start line counts Stock entries**, not the shelf, so an Undo restock leaves it as it was (ADR-0030 §3).
- INV-17 builds on this card: its unit codes are carried through joins (ADR-0031) and its single-unit Put in stock shows in this
  start line as built here.

### Order
Wave 1 (backend): a → b → c. · Wave 2 (frontend, after c's types land): d.

### Risks
- Joining changes INV-5 for every workshop, also on the human's dev data → the backfill test, the rewritten INV-5 and INV-15 tests,
  and the parity suite; the dev database is migrated by the human only.
- Two members moving units of one start at once → every write takes the production lock first, then the batches in ascending id.
- INV-27 (Live production screen) reads batches by step → it must ignore `joined` batches; noted for its plan.
