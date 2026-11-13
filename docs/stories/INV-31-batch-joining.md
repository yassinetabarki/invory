---
id: INV-31
title: Every move joins its start's batch
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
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
> Denim Jacket · Indigo M moved to Finishing. Batch B-0149 was split: the units moved are on B-0155." The batch card and the printed
> ticket already show "Split from B-0149" (INV-15), but nothing sums up where a start's units are once they are spread over more
> than one phase, and nothing joins two batches of the same start that land in the same phase.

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

- [ ] **AC-1 · A move joins a batch of the same start already in the phase.** A start never has two batches in the same phase.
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

- [ ] **AC-2 · A ticket's units have all moved on.** Scanning B-0149's ticket after its 6 units have all joined B-0153 refuses the
  move: "B-0149 has no units left: they joined batch B-0153. Scan the ticket of B-0153 instead." If B-0153's units have since all
  been put in stock, the message instead reads "B-0149 was put in stock on 6 Nov 2026. Nothing left to do." (following the chain to
  wherever the units ended up, however many batches it passed through).

- [ ] **AC-3 · Progress shows where a start's units are.** A batch card on Progress (and its phone card) shows, under its number:
  - **Split from …**, when the batch was split off another: B-0155, split from B-0147, shows "Split from B-0147" (already true of
    the printed ticket since INV-15; this adds it to the Progress card too).
  - A grey **start line**, when a start's units are spread over more than one phase: both B-0147 (7 units) and B-0155 (3 units, after
    the move in AC-1's fourth example) show "Sewing 7 · Finishing 3 of 10 started" (phase order; two lines at most, with the full
    text available as a tooltip). A start sitting in one phase only shows no such line.
  - **Units undone In cutting** (Undo batch) drop out of the breakdown — they are nowhere now — but "of N started" still counts
    them: a start of 12 where 2 units were undone before reaching Sewing reads "Sewing 7 · Finishing 3 of 12 started" (7 + 3 = 10;
    the 2 undone units are not named on the line).
