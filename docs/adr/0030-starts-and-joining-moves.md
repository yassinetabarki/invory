# ADR-0030 — Every move joins its start's batch

- **Status:** Accepted · 2026-11-14 (proposed by the tech-lead 2026-11-13 with INV-31's Technical work; accepted with its approval). Its appendix is
  applied to the costing skill in the commit of step INV-31-a.
- **Amends:** ADR-0023 decision 3 (moving part of a batch always made a new batch: now it joins the batch of its start already in
  that step).
- **Keeps:** ADR-0002, ADR-0009, ADR-0013 (another workshop's batch is a 404 and is never named), ADR-0014 and ADR-0023 decision 2
  (materials are taken once at Start batch and given back by Undo batch, per colour and size of the cut), ADR-0022, ADR-0024.
- **Extended by:** ADR-0031 (per-unit codes, INV-17).

## Context
Moving part of a batch makes a new batch each time, so one start can scatter into several batches in one phase with nothing linking
them on screen (INV-31). The human decided (INV-17 UI card, 2026-11-06) that a **start** (one batch as Start batch made it, with every
batch split from it) never has two batches in one step, and that the batch already there keeps its number. INV-17's per-unit codes
rely on this rule.

## Decision

### 1. A start is a column, not a guess
`production_batches.start_id` names the first batch of the start (itself for a batch made by Start batch). It is backfilled from the
`split_from_id` chains in id order and never changes. "Started" is the units of the start's `start` history entry. All of a start's
batches share one product, colour, size and production cut, so joining never mixes variants or cuts.

### 2. Every move joins
Under the production lock (ADR-0023), a move of n units into a step looks for the **join target**: the in-production batch of the same
start in that step with the lowest number, other than the batch moved. If there is one, it gains the n units and keeps its number and
its "since" day; otherwise the units move as before (a whole batch keeps its number, part of it becomes a new batch split from it). A
batch whose last units join another gets the status `joined` and `joined_into_id`, leaves Progress, keeps its last count and is never
deleted; its ticket is refused with the name of the batch that holds its units now (following `joined_into_id`). Put in stock never
joins. Batches already side by side are not merged. Undo batch is unchanged: it gives back per colour and size of the cut, so a joined
In cutting batch gives back for all the units it holds.

### 3. What Progress reads
A batch on Progress carries the batch it was split from, the start line ("Sewing 6 · Finishing 2 · In stock 1 of 9 started", written
by the server, only when the start's units are in more than one step or some are in stock; In stock last) and the join target of its
next and previous step. In stock is the sum of the start's Stock entries, so an Undo restock doesn't lower it (the units don't come
back to Progress); undone units are in no step but stay in "of N started". All of it is read for a page at once (one grouped query per page), never per row.

## Consequences
- INV-5's behaviour changes for every workshop: fewer batches per step. INV-5 and INV-15 tests that expect a second batch in a step
  are rewritten.
- Every reader of batches in production keeps reading `in_production`; `joined` batches are invisible to Progress, tiles, tickets and
  the phase holdings. INV-27's board inherits this.
- One more status in the CHECK and the enum.

## Alternatives rejected
- **Derive the start from `split_from_id` on each read** — a recursive query on every Progress page; a stored column is one index.
- **The lowest number survives a join** — the human chose that the batch already in the step keeps its number.
- **Merge batches already side by side** — rewrites what the workshop has seen; the human chose to leave them.

## Appendix — staged amendment to `.claude/skills/invory-costing-domain/SKILL.md`

### A. Glossary (new rows, after "Production cut")
| Start | One batch as Start batch made it, with every batch its units were later split into: one product, colour, size and cut | `production_batches.start_id` |
| Join | Units moved into a step where a batch of their start already is are added to it; it keeps its number; a batch emptied that way is `joined` | `joined_into_id`, `ProductionBatchStatus::Joined` |

### B. Rules (new block after "Start batch and Undo batch")
```
target(s, step)        = the in-production batch of start s in step with the lowest number (other than the batch moved), or none
move(b, n, step)       : target t → t.units += n; b.units −= n; b `joined` when it reaches 0 (whole batch)
                         no target → as before (whole: b changes step; part: a new batch split from b)
started(s)             = units of s's `start` entry;  placed(s) = units of s in production per step
in_stock(s)            = Σ units of the `stock` entries of s's batches (an Undo restock doesn't lower it)
```
Moves and joins never touch materials or the shelf. Undo batch is unchanged.
