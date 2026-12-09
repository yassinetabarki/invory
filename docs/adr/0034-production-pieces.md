# ADR-0034 — A piece is a one-unit production record beside the batches

- **Status:** Accepted · 2026-12-09 (proposed by the tech-lead with INV-42's Technical work; accepted with its approval).
- **Builds on:** ADR-0013 (workshop scoping), ADR-0014 (a cut takes and returns exactly), ADR-0022 (restocks of finished
  products), ADR-0023 (batches, the production lock, the cut and Undo batch), ADR-0027 and ADR-0029 (per colour and size, and stock
  per colour), ADR-0030 (starts and joins), ADR-0031 (per-unit codes).
- **Amends:** ADR-0023 decision 1 (a production record can also be a piece) and decision 5 (two number series).

## Context
INV-42 starts production from an order's product card when the shelf is short. The human decided (2026-12-08 and 2026-12-09) that
the second mode is **one product**: one physical unit (a **piece**), followed on its own through the workshop's phases, taking the
materials of one unit, and put in stock as a restock of one. It is deliberately **not a batch of one**: no batch number, no work
ticket, no unit label or QR code, no Scan lookup, no join or split, and one unit for its whole life. The card kept the feature whole
and left the storage to the tech-lead.

## Decision

### 1. One table, a kind
A piece is a `production_batches` row with `kind = piece` (`App\Enums\ProductionItemKind`; every existing row is `batch`). It has
its own number series, `production_counters.last_piece_number`, shown **P-0007** and padded like **B-0147**; the unique key becomes
`(workshop_id, kind, number)`, so the two series never share a number. `ticket_code` becomes nullable, because a piece has no ticket.
A piece is always 1 unit and keeps that count.

Rejected: a second `production_pieces` table — it would duplicate the cut, the materials take and return, Undo and Put in stock, and
force a union reader on Progress and the board. A batch of one — it would carry a batch number, a ticket, a scan and the join rules
the card excludes.

### 2. The same writers, the same maths
Start one product writes the same `production_cuts`, `production_cut_variants` and per-material rows as Start batch, through the
shared start writer, for one unit of one colour and size: the per-unit amounts are the composition's (unrounded, at most 8
decimals) and each stock's take is rounded once (`round4`, HalfUp). **Move to …**, **Undo one product** and **Put in stock** are the
existing Actions: a piece moves whole and never joins; Undo gives back exactly what it took while it is In cutting; Put in stock adds
one unit through `RecordRestock`, with Reference **P-0007** and Note **From production**, on the same 1,000,000-unit limit. The
production lock and its lock order (ADR-0023 decision 6) are unchanged, and so is the restock writer.

### 3. Outside the batch-only surfaces
A piece has no ticket code and cannot be found by ticket; its number is not digits, so the number lookup ignores it; it has no unit
codes, so Print unit codes and the unit labels print nothing; it is never a join target (its start is itself) and never splits. The
routes that would make a code or read a ticket answer 404 for a piece. On the read side a piece is a production record like any
other, with `piece` set: Progress, the tiles and the live board count it in units and count **batches** and **pieces** apart.

## Consequences
- Batch-only paths must filter or guard by kind: the scan lookup, the ticket and unit-code routes, joins and splits, and the words of
  the messages. Tests pin each.
- `production_batches` gains `kind` and a nullable `ticket_code`; `production_counters` gains `last_piece_number`; PostgreSQL gets the
  `kind` CHECK, SQLite the same rule through the model and the Actions.
- A piece in production locks its colour and size exactly as a batch does, because the locks read the same rows.
- A migration rollback after pieces exist cannot restore the old unique constraint on `(workshop_id, number)` without a clash; the migration's
  `down()` documents that and is a dev-only path.
- INV-5's, INV-17's, INV-31's and INV-40's behaviour tests stay unchanged; INV-5's schema test follows the new index and ticket
  rule (two expectations), and the piece's tests are additive. The Progress and board reads keep one query for their counts.

## Alternatives rejected
- **A piece as an order-line cut** — it would tie production to the order, which INV-14 and the card forbid, and it would lose the
  phase path and the shelf restock.
- **A nullable `piece_id` on every production row** — two shapes for one lifecycle, and every reader branching on two tables.
- **Reusing the batch number series** — a piece would consume a batch number (a B-0148 with no batch), and a P-number could collide
  with a B-number.
