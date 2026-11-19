# ADR-0032 — Fast scanning by default, tickets included

- **Status:** Accepted · 2026-11-19 (proposed by the tech-lead with INV-34's Technical work the same day; accepted with its approval). Its appendix is applied
  to the costing skill in the commit of step INV-34-a.
- **Amends:** ADR-0031 §3 ("A ticket always asks"; the switch Off at first).
- **Keeps:** ADR-0009 (writes are Inertia posts; only read-only lookups answer JSON), ADR-0024 decision 5 (a move goes back to `/scan`,
  never to the link), ADR-0031 §1 and §2.

## Context
INV-34 makes **Move units as soon as I scan** On on a device that never used it, extends it to batch tickets, and makes a QR link opened
from the phone's own camera move at once. A reload of that link, or going back to it, must not move again: the 2-minute rule that
guards units must guard tickets too. Today a ticket's warning reads every move that *landed on* the batch, so a batch that only
received joined units (B-0155 after B-0147 joined it) reads "B-0155 moved to Finishing 12 seconds ago" although it never moved.

## Decision

### 1. The device's choice, On unless it says Off
The switch stays in the browser's storage (`invory.scan.fast`): nothing saved, or storage that can't be read, is On; only a saved Off
is Off. No account or workshop setting.

### 2. A ticket moves at once like a unit, and the server keeps the 2-minute rule for both
`POST scan/batches/{batch}` takes `fast` like `POST scan/units/{unit}`. In fast mode the server refuses (`recent`) a batch that moved
itself less than 2 minutes ago, so the page asks first; the answer is the result card's data as a flash (`scan_result`), not a toast.

### 3. "The batch moved" means the batch itself changed step
`production_batch_moves.outcome` records what a window or scan move did: `moved` (the whole batch changed step, keeping its number),
`split` (a new batch was split off) or `joined` (the units joined the row's batch). Start, Put in stock and Undo rows, and rows written
before this ADR, have none. A ticket's 2-minute rule, and its confirm's warning, read only its own `moved` rows (forward or back). A
unit's rule is unchanged (`production_unit_id`).

### 4. A camera link moves from the page, never from the GET
`GET scan/u/<code>` and `GET scan/t/<code>` stay read-only. With the switch On, the page posts the move once after it loads (replacing
the link in the browser's history) and shows "Scanned B-0147-04." beside the result card. A reload or a back visit reaches the server's
2-minute rule, so it asks first instead of moving again.

## Consequences
- One nullable column on `production_batch_moves` (a CHECK on PostgreSQL); no backfill, since the rule looks back only 2 minutes.
- A ticket's confirm no longer warns about a batch that only received units (Off mode too).
- Existing fast-scan tests that assumed Off at first, or units only, change.

## Alternatives rejected
- **Moving on the GET of the link** — a link preview, a prefetch or a history restore would move units; writes stay posts.
- **Keeping today's warning (every move landing on the batch)** — the AC-3 sequence (B-0147 joins B-0155, then B-0155 is scanned)
  would ask first with a sentence that isn't true.
- **A from-batch key on every move** — more than the rule needs; INV-35 can add it if the scan log wants it.
- **An account or workshop setting** — the card keeps the choice per device.

## Appendix — staged amendment to `.claude/skills/invory-costing-domain/SKILL.md` (Unit codes, last bullet)
Replace "Fast scanning (the device's choice) moves a unit at once unless it moved less than 2 minutes ago (the server checks); a ticket
always asks first." with:

- Fast scanning (the device's choice, On unless the device saved Off) moves a unit or a whole batch at once, unless that unit, or that
  batch itself (`outcome = moved`), moved less than 2 minutes ago (the server checks); then the page asks first.
