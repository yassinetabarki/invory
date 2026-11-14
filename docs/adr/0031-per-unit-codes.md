# ADR-0031 — Per-unit codes

- **Status:** Accepted · 2026-11-14 (proposed by the tech-lead 2026-11-13 with INV-17's Technical work; accepted with its approval). Its appendix is
  applied to the costing skill in the commit of step INV-17-a.
- **Builds on:** ADR-0030 (starts and joining moves, INV-31), which must be accepted and delivered first.
- **Amends:** ADR-0024 (a ticket was the only paper a scan reads: a unit label is a second one).
- **Keeps:** ADR-0002, ADR-0009 (writes are Inertia posts; only read-only lookups answer JSON), ADR-0013, ADR-0022 (Put in stock writes a
  restock), ADR-0024 decisions 2 to 7.

## Context
INV-17 lets a workshop put a QR code on every unit and move units one by one, besides whole batches. A unit keeps one code for life,
whichever batch it is in; ADR-0030 keeps a start to one batch per step, so a unit's moves never multiply batches.

## Decision

### 1. Unit codes are rows, made only when asked
`production_units`: workshop, start, `number` (unique per start, from the counter `production_batches.last_unit_number` on the start's
first batch, never reused), the batch that holds the unit now, a secret `code` of 24 letters and digits (unique; shorter than a ticket's
32 so the link fits a small QR code at 22 mm), a status `in_production` / `in_stock` with the restock that took it. Codes are made by
Start batch (the tick, at most 200 units) or Print unit codes (at most 100 labels per print), for units of the batch that have none.
The shown code is the start's number and the unit's number, two digits, three for every unit of a start begun with 100 units or more.
Uncoded units stay plain counts on the batch.

### 2. Coded units follow every move
A batch's coded units never exceed its units (a test after every kind of move). A window move or Put in stock of n units takes the
coded units with the lowest numbers first, then uncoded ones; a batch that joins another hands all its coded units on. A unit scan moves
exactly one unit one step under ADR-0030's join rule: it joins the target, or becomes a batch of one split from its batch, or, as its
batch's last unit, the batch moves on with its number (or joins and leaves Progress); at the last phase it is put in stock as a restock
of 1 unit (Reference = the batch it was in, Note "From production"). Every history entry of a unit scan names the unit
(`production_batch_moves.production_unit_id`). A unit put in stock counts in ADR-0030's start line like any other Put in stock.

### 3. Scanning
A unit label holds `/scan/u/<code>` (behind `auth`, so a guest signs in and comes back). The lookup stays read-only JSON; the move is an
Inertia post. Fast scanning is a choice of the device (local storage); the post says `fast`, and the server itself refuses a fast move
of a unit moved less than 2 minutes ago, so the page then asks first. A ticket always asks.

## Consequences
- One more table with a workshop composite key on PostgreSQL; one restock per unit scanned at the last phase (a pile of 40 makes 40).
- "Your scans today" grows with unit scans: it becomes a deferred prop with a count and up to 500 lines.

## Alternatives rejected
- **A row for every unit, coded or not** — 1,000,000-unit batches would write a million rows; codes exist only when asked.
- **Fast moves decided by the page alone** — two phones would race the 2-minute rule; the server keeps it.
- **The 32-character ticket secret for units too** — the link would need a denser QR code than 22 mm prints reliably.

## Appendix — staged amendment to `.claude/skills/invory-costing-domain/SKILL.md`

### A. Glossary (new row, after "Join")
| Unit code | One unit of a start, "B-0147-03" (the start's number and the unit's own), made only when asked, never changed or reused; its label's QR holds a secret link | `ProductionUnit` / `production_units` |

### B. Rules (added to ADR-0030's block)
```
coded(b) ≤ units(b)    for every batch, at all times; a window takes coded units lowest number first, then uncoded
scan(u)                = move(batch(u), 1, next step) carrying u;  at the last phase: a restock of 1 unit```
