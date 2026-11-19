---
id: INV-34
title: Fast scanning on by default
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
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

- [ ] **AC-1 · On the first visit.** On a device where nobody has used the switch, the Scan page opens with the switch row reading
  **Move units as soon as I scan**, the pill **On** and the help sentence "On: a ticket or a unit label moves at once, with no
  confirm. Remembered on this device.". The field hint reads "A scanner works like typing. Each ticket or unit label moves at once.".
  With the switch Off the help sentence and the hint are today's ("Off: every scan asks you to confirm first. Remembered on this
  device." and "A scanner works like typing. Each ticket or unit label opens its move to confirm.").
- [ ] **AC-2 · A unit label moves at once.** On that device, scanning or typing B-0147-04 moves the unit with no confirm window: the
  result card shows "Moving B-0147-04 …", then **B-0147-04 moved to Finishing** and "1 unit · Denim Jacket · Indigo · S · joined batch
  B-0155 (now 4 units)". A unit in the last phase (B-0147-03 in Finishing) is put in stock at once: **B-0147-03 put in stock** and
  "1 unit · Denim Jacket · Indigo · S · Indigo S goes from 0 to 1". The field is empty and ready for the next scan.
- [ ] **AC-3 · A ticket moves its whole batch at once.** Scanning or typing B-0147 (7 units, Sewing) moves all 7 units with no confirm
  window: "Moving B-0147 …", then **B-0147 moved to Finishing** and "7 units · Denim Jacket · Indigo · S · joined batch B-0155 (now 10
  units)", the time, and the link "Wrong batch? Move it back on Progress › Finishing.". A ticket at the last phase (B-0155, 10 units)
  puts its units in stock at once: **B-0155 put in stock**, "10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10" and
  **See the restock**, which lists one restock of 10 units, Reference "B-0155", Note "From production". A ticket for a batch of 1 unit
  reads "1 unit". The field hint, the idle line and the refusals read as for a unit; the idle line is "Ready. Scan the next ticket or
  unit label." and a refusal titled "Not moved" keeps its sentence (for example "B-0147 was put in stock on 17 Nov 2026. Nothing left
  to do.").
- [ ] **AC-4 · Still asks when a second scan could be a mistake.** With the switch On, a ticket or a unit that was moved less than 2
  minutes ago opens the normal confirm instead of moving again, with the warning "B-0147 moved to Finishing 12 seconds ago (Admin).
  Scanning again moves it on to Put in stock." and the line "\"Move units as soon as I scan\" is on, but this was just moved, so
  Invory asks first.". Nothing moves until the confirm's main button (**Put 7 units in stock**, for example) is pressed; **Not now** moves nothing. A scan
  that finds a batch changed meanwhile keeps today's refusals ("B-0147 has changed since you scanned it: it now holds 6 units. Scan it
  again to move them on.").
- [ ] **AC-5 · A link from the phone's own camera.** With the switch On, opening a unit label's or a ticket's QR link from the phone's
  own camera (signed in; otherwise sign in first and come straight back) does not open a confirm: the Scan page moves it at once, a
  toast reads "Scanned B-0147-04." (for a ticket, "Scanned B-0147."), and the result card shows the outcome as in AC-2 and AC-3 (moved,
  put in stock, or "Not moved" with its sentence). The toast never replaces the card, which stays the one place for the outcome.
  Reloading or going back to that page does not move it again: it is a unit or ticket moved less than 2 minutes ago, so AC-4 applies.
  With the switch Off the link opens the confirm, as today.
- [ ] **AC-6 · A choice already made is kept.** On a device where someone already turned the switch Off, it still opens Off, with a
  confirm after every scan, ticket or unit label. On a device where it was turned On, it stays On. Turning it Off or On on any device
  is remembered there after the page is closed and opened again, and announced: "Scans now ask first." / "Scans now move units at
  once.". In a private window or with storage blocked, the Scan page opens On for that visit, the switch still works until the page is
  left, and nothing breaks.
- [ ] **AC-7 · A mistaken scan can be corrected.** After a unit or a batch moved at once, its result card keeps the link "Wrong unit?
  Move it back on Progress › Finishing." (a batch: "Wrong batch? …") and the scan is listed in **Your scans today**. The way back is
  **Move back** on Progress and, for what was put in stock, **Undo restock** in Restocks, exactly as today. Only the newest outcome
  shows on the card; the earlier ones are in Your scans today.
