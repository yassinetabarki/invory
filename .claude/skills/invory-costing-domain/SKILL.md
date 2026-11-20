---
name: invory-costing-domain
description: Invory business rules for fashion bill-of-materials (BOM) costing and production capacity — glossary, units, exact formulas for effective quantity, waste, line cost, unit cost, max producible quantity and bottleneck, rounding/precision rules, edge cases, and a worked example to test against. Use whenever implementing, testing, displaying or reviewing anything about materials, products, BOM/composition, cost or "how many can we produce".
---

# Invory costing domain

This file is the **single source of truth** for Invory's business maths. Code, tests and UI copy must match it.
If a rule here is wrong or incomplete, stop and ask the tech-lead to update it (with an ADR if it changes behaviour). Do not "fix" it locally in code.

## Glossary (use these words in code, UI and tests)

| Term | Meaning | Code name |
|---|---|---|
| Material | A primary item bought and stocked (fabric, button, thread, sole…) | `Material` / `materials` |
| Product | A final fashion item we make (jacket, sneaker, tote…) | `Product` / `products` |
| Composition / BOM | The list of materials (with quantities) that make **one unit** of a product | `ProductComponent` / `product_components` |
| Component line | One row of the BOM: material + quantity per unit + waste % | `BomLine` (domain VO) |
| Quantity mode | A component line is **Same for every variant** (one quantity, every line before INV-16) or **By colour and size** (a quantity per colour × size of the product; a variant with no quantity doesn't use the material) | `quantity_mode`, `ComponentQuantityMode` (`same`, `by_variant`) |
| Quantity cell | The quantity of a by-colour-and-size line for one colour and one size, in the material's unit, > 0 | `ProductComponentQuantity` / `product_component_quantities` |
| Variant composition | The lines one variant uses: every `same` line, and every `by_variant` line with a cell for it, at that cell's quantity | resolved in `ProductCostingService` |
| Guaranteed / best | Of a colour or a product: the smallest / largest capacity of its variants. Any mix up to *guaranteed* units can be made; *best* is one variant made on its own | `guaranteed`, `best` |
| Waste % | Expected loss on top of the net quantity (cutting, shrinkage, defects) | `waste_percent` |
| Effective quantity | Quantity actually consumed per unit, waste included | `effective_quantity` |
| Unit cost | Total cost to make one unit of a product | `unit_cost` |
| Capacity / can produce | Max whole units we can make **now** from stock on hand | `max_producible` |
| Bottleneck | The material that limits capacity | `bottleneck` |
| Stock status | `out` if `quantity_on_hand = 0`; else `low` if `reorder_level` is set and `quantity_on_hand <= reorder_level`; else `in_stock`. Computed server-side. "Needs restock" = `low` or `out` | `stock_status` / `StockStatus` enum |
| Stock mode | A material keeps **One stock for all colours** (every material before INV-21) or **Stock per colour** (a quantity per colour of Settings › Colours) | `stock_mode`, `MaterialStockMode` (`single`, `per_colour`) |
| Cost mode | Of a per-colour material: **Same cost for every colour** or **Cost per colour** | `cost_mode`, `MaterialCostMode` (`same`, `per_colour`) |
| Colour stock | The quantity on hand (and, with cost per colour, the unit cost) of one colour of a per-colour material | `MaterialColour` / `material_colours` |
| Stock (of a take) | A one-stock material, or one colour of a per-colour material | `stockColourId` |
| Selling price | Optional price of one unit of a product; pre-fills "Record a sale" | `selling_price` |
| Margin | Selling price minus unit cost, as an amount and a % of the selling price | `margin` (`amount`, `percent`) |
| Sale | A recorded sale: product, whole-unit quantity, unit price, date, optional note. **Does not change material stock** | `Sale` / `sales` |
| Units covered | Units of a product that one material's stock covers on its own | `units_covered` |
| Next limit | The bottleneck and capacity a product would have if its current bottleneck were unlimited | `next_limit` |
| Stock movement | A history entry of a material: `created`, `restock`, `correction`, `price_change`, `cutting`, `cutting_return` ("Back from cutting") | `StockMovement` / `StockMovementType` enum |
| Order | A client's order: its client (INV-4; the order keeps her name), order date, optional note, and one or more order lines. Recording, editing or deleting an order **never changes material stock or sales** (S-48); only "Start cutting" and "Move back to To start" on a line do (S-53). An order can't be deleted while any unit is in cutting or ready to ship (S-49) | `Order` / `orders` |
| Client | A person or a shop who orders: a name (up to 100 characters, may repeat), a phone (unique in the workshop, compared on its digits: "22345678", "+216 22 345 678" and "22.345.678" are one number, shown "22 345 678"), a city (up to 60) and, if known, a source (Instagram, Facebook, TikTok, WhatsApp, Website, Walk-in / shop, Word of mouth, Other with an optional text of 40). Never edited or removed; every order has one (INV-4, ADR-0021) | `Client` / `clients`, `ClientSource`, `PhoneNumber` |
| Restock of finished products | Finished units that were made or arrived, **added** to the shelf in their colours and sizes for 1 to 50 products, with a date (not after today), an optional reference (64) and note (255), and who recorded it. Never changes materials, costing, sales or orders. Undone as a whole while every variant still holds what it added; it then stays, marked Undone (INV-3, ADR-0022). Not the material Restock | `ProductRestock` / `product_restocks`, `ProductRestockLine` |
| Order line | One product of an order with its whole-unit quantity (1 … 1 000 000); one line per product per order, at most 50 per order | `OrderLine` / `order_lines` |
| Stage counts | How many units of an order line are To start, In cutting, Ready to ship and Shipped; they always add up to the line's quantity. To start = quantity − the other three (S-49) | `in_cutting`, `ready_to_ship`, `shipped` (`to_start` derived) |
| Open order | An order with at least one line not fully shipped (`shipped < quantity`). Once every line is fully shipped the order is "Shipped". One rule drives the Orders list's "Open orders" filter, its count and its totals (S-50) | `Order::open()` / `Order::shipped()` scopes, `OrderStatusFilter` enum |
| Cut | One "Start cutting" of N units of an order line, remembering per material the exact amount per unit and the amount taken. A move back to To start returns from the latest cut first (S-53) | `OrderLineCut` / `order_line_cuts` |
| Production phase | One of the workshop's own phases between In cutting and Put in stock (0 to 6, in order, a name of up to 24 characters, unique ignoring capitals). In cutting and Put in stock are always there and have no row. A phase that holds units keeps its place and can't be removed (INV-5, ADR-0023) | `ProductionPhase` / `production_phases` |
| Batch | Units of one product in one colour and one size, made together for the shelf, numbered per workshop ("B-0147", never reused). In production it is In cutting or in one phase, since a day; it moves one phase at a time, and moving part of it splits off a new batch. Put in stock (all its units) or Undo batch (only In cutting) ends it. Never tied to an order (INV-5, ADR-0023) | `ProductionBatch` / `production_batches`, `ProductionBatchStatus` |
| Production cut | What one Start batch took out of stock for all its batches, per material, like a Cut of an order line; Undo batch gives back from it (INV-5, ADR-0023) | `ProductionCut` / `production_cuts` |
| Start | One batch as Start batch made it, with every batch its units were later split into: one product, colour, size and cut (INV-31, ADR-0030) | `production_batches.start_id` |
| Join | Units moved into a step where a batch of their start already is are added to it, which keeps its number; a batch emptied that way is `joined` and leaves Progress (INV-31, ADR-0030) | `joined_into_id`, `ProductionBatchStatus::Joined` |
| Unit code | One unit of a start with its own code, "B-0147-03" (the start's number and the unit's), made only when asked, never changed or reused; its label's QR holds a secret link; it follows its unit into every batch (INV-17, ADR-0031) | `ProductionUnit` / `production_units` |
| Order line size | One size of an order line: the units ordered in that size and its stage counts (In cutting, Ready to ship, Shipped; To start derived). Only sizes ordered have one. The line's quantity and stage counts are the sums of its sizes. A line recorded before sizes holds one "One size" row (S-60, S-61, ADR-0016) | `OrderLineSize` / `order_line_sizes`, `OrderLineSizeMode` |
| Size | One size of the workshop's list ("S", "36", "One size"): a name (at most 12 characters, unique in the workshop ignoring capitals) and a position. Never removed; renamed and moved in Settings › Sizes. Listed by position, then creation order. Every workshop starts with 19: XS, S, M, L, XL, XXL, XXXL, 36 … 46, One size, at 10, 20 … 190 (INV-18, ADR-0028) | `Size` / `sizes` |
| One size | The one size of each workshop flagged `is_one_size`, whatever its name: a product that has it has no other size, no size in its variant SKU and one field per colour | `sizes.is_one_size` |
| Product sizes | The sizes a product comes in, chosen on Add and Edit product, at least one, in list order | `product_sizes`, `ProductSizes` |
| Suggested sizes | The sizes a category pre-selects on Add product, per workshop; none set = One size | `product_category_sizes` |
| Finished stock | The finished units of a product on the shelf, counted per colour and size (per size before INV-2). Set by "Update stock" (a count, not a plus or minus; the last save wins); a Restock of finished products adds to it (INV-3); S-57 adds cancelled units. Never changes "Can produce now", the unit cost, the materials, sales, orders or the Inventory value (S-56, ADR-0017) | `ProductSizeStock` / `product_size_stocks`, `FinishedStock` |
| Colour | One colour of the workshop's list: a name (at most 32 characters, unique in the workshop ignoring capitals), a code (2 to 4 capitals or digits, unique in the workshop, never changed; INV-2 builds variant SKUs from it), a swatch (`#RRGGBB`, capitals) and a position. Never removed. Every workshop starts with 20 defaults. A product has at least one colour, from its own workshop (INV-1, ADR-0018) | `Colour` / `colours`, `product_colours` |
| Variant | One colour of a product in one size ("the Denim Jacket in Indigo, size M"). Not stored on its own: a product, a colour and a size, with its own finished stock (INV-2, ADR-0019) | product id + colour id + size id |
| Barcode | An EAN-13 number of the workshop, made by Invory, for one colour and one size; it stands for one or more product names and never changes (INV-8, ADR-0020) | `Barcode` / `barcodes`, `BarcodeName` / `barcode_names` |
| Name key | A product name in plain form (trimmed, single spaces, small letters) that decides "the same name" for barcodes | `name_key`, `NameKey` |
| Variant SKU | Product SKU + colour code + size ("PRD-JKT-001-IND-S"; "PRD-TOT-001-CAM" for "One size"); built on every read | `VariantSku` |
| Workshop | The business account. Every user belongs to one; every material, product, composition, stock movement, sale, order, order line, photo, unit, category and colour belongs to one | `Workshop` / `workshops`, `workshop_id` |

## Workshops (added 2026-10-14, D-9, ADR-0013)

- **R1** Every account belongs to exactly one workshop. Every material, product, composition line, stock movement, sale, order, order line,
  photo, unit, category and colour belongs to exactly one workshop.
- **R2** You see and change only your workshop's records. Another workshop's record behaves as if it doesn't exist: **404, never 403**.
- **R3** SKUs, unit and category names, and colour names (ignoring capitals) and colour codes are unique per workshop (not per
  installation).
- **R4** A composition uses only materials of its product's workshop; a sale only products of its workshop; a product only colours of
  its workshop.
- **R5** Every figure (unit cost, can produce, bottleneck, inventory value, sales totals, dashboard) is computed over one workshop's
  records. The costing formulas don't change.
- **R6** Signing up creates a new workshop with the new account as its only member, empty except for its 20 default colours (INV-1).

The formulas below always run over one workshop's records; they don't change.

## Units and categories

Units and categories are **database tables** managed in Settings by any member of the workshop. Each workshop has its own lists, starting
from the defaults below (S-45; ADR-0008, S-21). Each row has an immutable `code`
(used in forms, filters and URLs), an editable `name`, a `position` and `archived_at`. Archived rows are hidden from pickers but still show on
existing records. A row can be deleted only when nothing references it.
- `units` (seeded defaults, `is_system`): `m, cm, yd, sqm, sqft, kg, g, l, ml, pc, pair, roll, cone`. Users may add, rename and archive units.
  Each unit has a `dimension` (`UnitDimension` enum: length, area, mass, volume, count, package) and a `factor_to_base` (decimal string,
  scale 12; `null` for `package`). Seeded units keep a fixed dimension and factor.
  A BOM quantity is **always expressed in the material's own unit**. There are **no conversions** in Phase 3. The factor exists for a later
  conversion story, which needs its own ADR and rules here.
- **A material's unit can't change while any non-deleted product's BOM uses it** (validation error on `unit`; decided 2026-10-09, Q7).
- `material_categories` (defaults): `fabric, lining, interlining, leather, thread, trim, fastener, label, sole, hardware, packaging, other`.
- `product_categories` (defaults): `apparel, footwear, bag, accessory, jewelry, other`.
- `ProductStatus`: `draft, active, archived`. Only `active` products can be sold (mockup copy "Only active products can be sold").
- `SalesPeriod`: `last_7_days, last_30_days, this_month, this_year` (default `last_30_days`).
- `StockMovementType`: `created, restock, correction, price_change, cutting, cutting_return` (labelled "Back from cutting").
- Each PHP enum exposes `label(): string` and `static options(): array<array{value:string,label:string}>`. The frontend gets options as props
  (or from the shared `reference` prop) and never hard-codes labels.

## Formulas (per colour and size since 2026-11-07, INV-16, ADR-0027)

```
For a product P, a variant v = (colour c, size z) of colours(P) × sizes(P), and a line L of P (material m, waste w):

q(L, v)               = L.quantity                     when L is `same`
                      = cell(L, c, z)                  when L is `by_variant` and has that cell
                      = none                           otherwise (v doesn't use L)
lines(P, v)           = the lines L with q(L, v) ≠ none                                    ← the variant composition
effective_qty(L, v)   = q(L, v) × (1 + w / 100)
line_cost(L, v)       = effective_qty(L, v) × m.unit_cost
material_cost(P, v)   = Σ line_cost(L, v) over lines(P, v)
unit_cost(P, v)       = material_cost(P, v) + P.labor_cost + P.overhead_cost
                        (P.overhead_cost is never null: a blank overhead is stored as 0, S-43)

required(m, v)        = Σ effective_qty(L, v) over the lines of lines(P, v) whose material is m     ← aggregate per material!
units_possible(m, v)  = ⌊ m.quantity_on_hand / required(m, v) ⌋
max_producible(P, v)  = min over the materials of lines(P, v) of units_possible(m, v);  null when lines(P, v) is empty
bottleneck(P, v)      = the material with the smallest units_possible(m, v)  (tie → lowest name in byte order, then lowest id)

guaranteed(P, c)      = min over sizes z of max_producible(P, (c, z))       (variants with null left out; null if all are)
best(P, c)            = max over sizes z of max_producible(P, (c, z))
binding(P, c)         = the size z giving guaranteed(P, c)  (tie → size order);  bottleneck(P, c) = bottleneck(P, (c, binding))
guaranteed(P)         = min over every variant v of max_producible(P, v);  best(P) = max over every variant
binding(P)            = the variant giving guaranteed(P)  (tie → colour list order, then size order);  bottleneck(P) = its bottleneck
best_at(P)            = the variant giving best(P)        (tie → colour list order, then size order);  named on screen by its colour
                        and its bottleneck ("Best case: 112 units, in Indigo — limited there by Metal shank button 17mm")
unit_cost_range(P)    = min and max of unit_cost(P, v) over every variant

When P has no `by_variant` line, every variant has the same composition and:
unit_cost(P, v) = unit_cost(P),  max_producible(P, v) = guaranteed = best = max_producible(P),  bottleneck as today.
The formulas of before INV-16 (effective_qty(L), required(m), max_producible(P) …) are this case.

stock_value(m)        = m.quantity_on_hand × m.unit_cost                    (unchanged)
inventory_value       = Σ stock_value(m) over the workshop's non-deleted materials   (unchanged)
```
- Per-colour and per-product figures are each **on their own**: the colours share `same` materials (buttons, thread), so
  `best(Indigo) + best(Black)` may not be makeable together. Like `units_covered`, they ignore what other variants would use.

### Stock and cost per colour of a material (added 2026-11-09, INV-21, ADR-0029)

```
For a material m and a colour c:
stock(m, c)           = m.quantity_on_hand                       when m is one stock
                      = the quantity of m's row of colour c      when m is per colour and has that row
                      = 0, "missing"                             otherwise
unit_cost(m, c)       = m.unit_cost                              when m is one stock, or per colour with the same cost
                      = the cost of m's row of colour c          when m has cost per colour and that row
                      = none                                     otherwise (missing colour, cost per colour)

For a variant v = (c, z) of P:  line_cost(L, v) = effective_qty(L, v) × unit_cost(m, c);
                                units_possible(m, v) = ⌊ stock(m, c) / required(m, v) ⌋
A variant with a line whose unit_cost(m, c) is none has no unit cost and no margin, and is left out of unit_cost_range(P) and the
margin range; its capacity is 0 (that material is its bottleneck, missing).

total(m)              = Σ_c q(m, c)  for a per-colour material (stored as m.quantity_on_hand)
m.unit_cost           = the same cost, or the lowest colour cost with cost per colour (stored; one writer, MaterialStockWriter)
stock_value(m)        = Σ_c round4( q(m, c) × unit_cost(m, c) )  with cost per colour
                      = round4( total(m) × m.unit_cost )         otherwise
inventory_value       = Σ stock_value(m) over the workshop's non-deleted materials
status(m)             = out       when every q(m, c) = 0
                      = low       when the reorder level is set and some q(m, c) ≤ it      (no reorder level: never low)
                      = in_stock  otherwise                                          (one-stock materials: unchanged)

Per colour c of P, for a per-colour material m on P's composition (composition table "View by colour", "Used in" "By colour"):
units_possible(m, P, c) = min and max over the sizes z of P of units_possible(m, (c, z))   ("Indigo 103–142 units"; one number
                          when min = max, "Indigo 126 units"); "no stock" when m lacks c
```
- A variant of colour c is matched to the material's row **by colour id**. Within one variant all lines of a material draw on one
  colour, so `required(m, v)` is still summed per material and the bottleneck tie-break is unchanged.
- When P uses no per-colour material, every figure is as before INV-21. A product that uses a per-colour material is costed per variant
  even when every line is `same`.
- The next limit of a varying product (its "Used in" suggestion) is that of its binding colour and size: with a `same` line of 1.8 m
  on Denim 12oz, "this material limits Denim Jacket to 20 units, in Black".
- Ledger: every entry of a per-colour material names its colour (`stock_movements.colour_id`); the entries of one receipt or switch
  share an `entry_group`. Entries without a colour add up to the one stock (0 while per colour), the entries of colour c to that
  colour's row (0 once it is gone), all entries to `materials.quantity_on_hand`. A switch to per colour is one `colour_split` group
  ("Split by colour · Indigo 250 m"), a switch back one `colour_join` group ("Joined into one stock · 290 m"); the colour rows go,
  their entries stay. A colour can be removed only at 0 and with no entry naming it.
- Restock of a per-colour material: one date and reference, a quantity per colour (empty = not received), a price per colour with cost
  per colour or one price with the same cost; "use as the new unit cost" changes only the colours that received a quantity; one
  `restock` entry per colour received (and a `price_change` where the cost changed), all in one group.

### Material usage and next limit (added 2026-10-08, decision 3)

For a material m and every non-deleted product P whose BOM uses m:

```
needed_per_unit(m, P) = required_P(m)                 (effective quantity, waste included, summed over P's lines of m)
units_covered(m, P)   = units_possible_P(m) = ⌊ m.quantity_on_hand / required_P(m) ⌋      (m alone, other materials ignored)
can_make_now(P)       = max_producible(P)             (the whole BOM)
limited_by(P)         = bottleneck(P);  is_bottleneck = (bottleneck(P) = m)
next_limit(P, m)      = only when bottleneck(P) = m: max_producible and bottleneck of P's BOM with every line of m removed
                        (same tie-break as bottleneck). null when m is P's only material.
```
`next_limit` reads "if you restock m, the next limit is X at N units". It can equal the current capacity (a tie at the bottleneck).
Worked example: the button limits the Denim Jacket to 112; without it the next limit is Denim 12oz Indigo at **126**.

Per colour and size (INV-16, ADR-0027):
```
needed_per_unit(m, P, v) = required(m, v)                                  for every variant v whose composition uses m
units_covered(m, P, v)   = units_possible(m, v)
next_limit(P, v, m)      = only when bottleneck(P, v) = m: max_producible and bottleneck of lines(P, v) without m
```
A product with no `by_variant` line gives one figure per product, as today. Which variants a screen lists, or a min–max, is the
screens' choice.

### Selling price and margin (added 2026-10-08, decision 5)

```
margin(P)             = P.selling_price − unit_cost(P)                       scale 4, may be negative
margin_percent(P)     = margin(P) ÷ P.selling_price × 100                    scale 2, HalfUp   (gross margin: % of the selling price, not markup on cost)
```
`selling_price` is optional (`decimal(12,4)`, ≥ 0). `selling_price = null` → `margin = null`. `selling_price = 0` → `margin.amount = −unit_cost`, `margin.percent = null`.
Per colour and size (INV-16):
```
margin(P, v)          = P.selling_price − unit_cost(P, v)            scale 4;   margin_percent(P, v) as today, per variant
```
Worked example: Denim Jacket at selling price `89.0000` → `margin.amount = "53.2460"`, `margin.percent = "59.83"`.

### Sales (added 2026-10-08, decision 1)

```
sale_total(S)         = S.quantity × S.unit_price                            scale 4 (quantity is a whole number ≥ 1)
revenue               = Σ sale_total(S) over the workshop's sales in the period
units_sold            = Σ S.quantity over the workshop's sales in the period
sales_count           = number of the workshop's sales in the period
average_sale          = revenue ÷ sales_count                                scale 4, HalfUp; null when sales_count = 0
products_sold_count   = number of distinct products sold in the period
top products          = per product: units_sold and revenue over the period; ranked by the chosen metric descending
                        (tie → the other metric descending, then lowest product id); first 5
percent_of_top(p)     = metric(p) ÷ metric(first ranked) × 100              scale 2, HalfUp (drives the bar length; 100.00 for the first)
                        if metric(first ranked) = 0 (e.g. only zero-price sales ranked by revenue) → "0.00" for every product
```
Worked example (sales fixture of the UI-first plan, last 30 days): 48 sales, 296 units, revenue `"16850.0000"`, average sale `"351.0417"`;
top by units T-shirt 142 (`100.00`), Jeans 64 (`45.07`), Denim Jacket 38 (`26.76`), Belt 31 (`21.83`), Tote 12 (`8.45`).
Periods are inclusive calendar-day ranges ending today (app timezone): `last_7_days` = today − 6 … today, `last_30_days` = today − 29 … today,
`this_month` = 1st of this month … today, `this_year` = 1 January … today. A sale's date can't be in the future.
"Sold (30 d)" on products always uses `last_30_days`. Recording, editing or deleting a sale **never** changes material stock.
"Can't produce" counts the workshop's products (any status) whose `max_producible = 0`; products with an empty BOM (`null`) are not counted.

### Restock and price history (added 2026-10-08, decision 4)

```
restock(m, q, price, update_unit_cost):
    m.quantity_on_hand' = m.quantity_on_hand + q                             q > 0 (max 4 decimals), price ≥ 0 (max 4 decimals)
    m.unit_cost'        = price  if update_unit_cost (default on)            latest price paid, NOT a weighted average
                        = m.unit_cost otherwise
    history: one `restock` movement (quantity q, unit price paid, reference); plus one `price_change` movement
             (unit_cost before → after) when the unit cost actually changed. Both are dated with the receipt date.
```
A manual edit of `quantity_on_hand` is logged as a `correction` (before → after; no reason is recorded, decided 2026-10-13, F-40); a manual edit of `unit_cost` as a `price_change`.
History is listed newest first (date, then entry order) with who did it.

### Cutting and returning stock (added 2026-10-16, D-10/D-11, ADR-0014; replaces Q9)

```
start_cutting(line, N):                                   N whole, 1 ≤ N ≤ to_start(line)
    requires: the product is not deleted                  (archived and draft products can be cut; a deleted product's units
                                                          still move on and back)
    requires: BOM empty  or  N ≤ max_producible(P)        on the stock saved at that moment
    required_exact(m)  = Σ effective_qty(L) over m's lines, unrounded (at most 8 decimals)
    needed(m, N)       = round4( required_exact(m) × N )             HalfUp, once per material per cut
    short_by(m, N)     = round4( N × required_exact(m) − stock(m) )  only for materials where that is > 0
    stock'(m)          = stock(m) − needed(m, N)                     never below 0
    remembers, per material: per_unit = required_exact(m), taken = needed(m, N), the material's unit
    history: one `cutting` entry per material (quantity = needed), dated today; none for an empty BOM

back_to_start(line, k):                                   k whole, 1 ≤ k ≤ in_cutting(line)
    cuts of the line, latest cut first; from each cut c take k_c = min(k still to return, c.units − c.units_returned)
    held(c, m, r)      = round4( per_unit(c, m) × r )                r = outstanding units of c
    returned(c, m)     = held(c, m, r) − held(c, m, r − k_c)         a cut returned in full gives back exactly `taken`
    stock'(m)          = stock(m) + Σ_c returned(c, m)
    nothing back for a material deleted since, or whose unit changed since the cut
    a deleted product's units return their materials like any other
    history: one `cutting_return` entry per material that gets something back, dated today
```
- The current composition is never read for a return. Units no cut covers return nothing.
- "You can cut at most N now: <bottleneck> runs short. Restock it first, or cut N or fewer." uses N = `max_producible(P)` and names
  `bottleneck(P)`, also when several materials are short (every short material still shows its "Short by"). When
  `max_producible(P) = 0`, the message reads "You can't cut any now: restock <bottleneck> first."
- Never touch stock: Mark ready, Ship, their Move back, editing or deleting an order, recording a sale.
- Deleting an order is refused while any unit is in cutting or ready to ship ("<client> can't be deleted: N units are in cutting or
  ready to ship. Move them back to To start first."), so no material taken out of stock is lost by deleting. An order whose units are
  only to start or shipped deletes as before and returns nothing.
- Open orders never set stock aside: "Can produce" uses the stock on hand only.

Worked example (demo stock, Denim Jacket): cutting 30 takes 59.4 m Denim 12oz Indigo, 240 pc Metal shank button 17mm, 3,780 m
Polyester thread and 30 pc Woven brand label; the denim goes from 250 to 190.6 m, "Can produce now" from 112 to 82 (bottleneck the
button, ⌊660 / 8⌋), and the inventory value from TND 10,544.300 to 9,936.680. Moving 5 back returns 9.9 m, 40 pc, 630 m and 5 pc (denim
200.5 m, can produce 87); if the jacket needs 10 buttons by then, still 40 pc. After cutting 30 at 8 buttons and then 10 at 10
buttons, moving 5 back returns 50 pc (the latest cut first). With the button at 100 pc, cutting 20 is refused (needs
160 pc, short by 60 pc, at most 12); cutting 12 leaves 4 pc. With the button at 7 pc, at most 0.

### Start batch and Undo batch (added 2026-11-02, INV-5, ADR-0023; per colour and size since INV-16, ADR-0027)

```
start_batch(P, grid):                                     grid = units n_v per colour and size of P, whole, 0 … 1,000,000 each
    N = Σ n_v                                             N ≥ 1; P not deleted
    required_exact(m, v) = Σ effective_qty(L, v) over m's lines of lines(P, v), unrounded (at most 8 decimals)
    total_exact(m)       = Σ_v n_v × required_exact(m, v)
    requires: total_exact(m) ≤ stock(m) for every material m          (exact; with no `by_variant` line this is N ≤ max_producible(P))
    needed(m)            = round4( total_exact(m) )                    HalfUp, once per material per start
    short_by(m)          = round4( total_exact(m) − stock(m) )         for materials where that is > 0
    stock'(m)            = stock(m) − needed(m)
    writes: one production cut c; per variant with n_v > 0 its units and, per material, per_unit(c, v, m) = required_exact(m, v);
            per material taken(c, m) = needed(m); one batch per variant with n_v > 0, In cutting since today
undo_batch(b):                                            only while b is In cutting; b in variant v, k = units(b)
    r_u                  = units of variant u in c not returned yet
    held(c, m, r)        = round4( Σ_u r_u × per_unit(c, u, m) )
    returned(m)          = held(c, m, r) − held(c, m, r with r_v − k)          every batch of a start undone = exactly `taken`
    nothing back for a material deleted since, or whose unit changed since the start
put_in_stock(b, k):                                       1 ≤ k ≤ units(b); P not deleted; a restock "From production"
    finished_stock(P, colour, size) += k                  never above 1,000,000; materials and costing unchanged
```
Cuts made before INV-16 hold the same per-unit amount for every variant, so their `held` figures are unchanged.

- Moves between phases never touch materials or the shelf. Undoing the restock of a Put in stock takes the units off the shelf; the
  batch doesn't come back and its materials stay used.
- Batches and order cuts take from the same stock under the same locks until INV-14 removes cutting from orders.
- A mixed grid (more than one colour and size, and a `by_variant` line) refused for short stock says "Short on <A>. Restock it
  first, or lower the units." / "Short on <A> and <B>. Restock them first, or lower the units." (composition order, no "at most"
  number); one colour and size, or a product with no `by_variant` line, keeps "You can cut at most N now: …".
- Per colour of a material (INV-21, ADR-0029):
  ```
  stock s = (m) for a one-stock material, (m, c) for colour c of a per-colour material
  total_exact(s)        = Σ n_v × required_exact(m, v) over the variants v that draw on s
  requires: total_exact(s) ≤ stock(s) for every stock s;  needed(s) = round4(total_exact(s)), once per stock per start
  remembered: per stock its colour (null for one stock) and taken(c, s) = needed(s)
  held(c, s, r)         = round4( Σ_u r_u × per_unit(c, u, m) ) over the cut's variants u of s's colour (every variant when s has none)
  a return goes to: the one stock if m is one stock now (whatever the take came from); colour c if m is per colour now and has c
                    (c = the take's colour, or the batch's colour for a take made from one stock); otherwise nothing back
  ```
  *Mixed* (no "at most N") also when the product uses a per-colour material (even with only `same` lines): "Short on Denim 12oz in
  Black. Restock it first, or lower the units." · "Short on Denim 12oz in Black and Metal shank button 17mm. Restock them first, or
  lower the units." · "Short on Denim 12oz in Black and Light wash. Restock them first, or lower the units." (one material in several
  colours names its colours in list order after "in"). One colour and size: "You can cut at most N now: Denim 12oz in Black runs
  short." Nothing back for a colour the material no longer has: "Light wash not on this material, not returned".

Worked example (Denim Jacket, 900 buttons): Indigo M 6 and Indigo L 10 = 16 units take 31.68 m Denim 12oz Indigo, 128 pc Metal shank
button 17mm, 2,016 m Polyester thread and 16 pc Woven brand label as one production cut; B-0153 (6) and B-0154 (10) start In cutting;
"Can produce now" goes from 112 to 96 (⌊772 / 8⌋). Undoing a 4-unit batch In cutting gives back 7.92 m, 32 pc, 504 m and 4 pc.

### Starts and joining moves (added 2026-11-14, INV-31, ADR-0030)

```
start(b)               = the first batch of b's start (b itself for a batch made by Start batch)      stored: production_batches.start_id
target(s, step)        = the in-production batch of start s in step with the lowest number (other than the batch moved), or none
move(b, n, step)       : target t → t.units += n, t keeps its number and its "since" day; b.units −= n;
                         b `joined` (joined_into_id = t, no phase, its last count kept) when all its units moved
                         no target → as before (whole: b changes step and keeps its number; part: a new batch split from b)
started(s)             = units of s's `start` entry
placed(s, step)        = units of s's batches in production in that step
in_stock(s)            = Σ units of the `stock` entries of s's batches          (an Undo restock doesn't lower it)
start_line(s)          = placed(s, step) for each step holding units, in path order, then "In stock in_stock(s)", "of started(s) started";
                         none when every unit is in one step and in_stock(s) = 0          ("Sewing 6 · Finishing 2 · In stock 1 of 9 started")
```
- Put in stock never joins. Batches already side by side are not merged: the next move joins the lower number.
- Joins never touch materials or the shelf. Undo batch is unchanged: a joined In cutting batch gives back for all the units it holds
  (every batch of a start shares one product, colour, size and cut). Undone units are in no step but stay in "of N started".
- The ticket of a `joined` batch follows `joined_into_id` to the batch holding its units: "B-0149 has no units left: they joined batch
  B-0153. Scan the ticket of B-0153 instead."; when that batch was put in stock, its stock sentence with its date.

Worked example: B-0149 (6, Sewing) and B-0153 (3, Finishing, split from B-0149). Moving 2 of B-0149 to Finishing: B-0153 holds 5, B-0149
4, no new batch; "2 units of Denim Jacket · Indigo M moved to Finishing and joined batch B-0153." Moving all 6 instead: B-0153 holds 9,
B-0149 is joined. Putting 1 of B-0153's 3 in stock: "Sewing 6 · Finishing 2 · In stock 1 of 9 started".


### Unit codes (added 2026-11-14, INV-17, ADR-0031)

```
unit u                 = one unit of start s with a code: number(u) unique in s (from s's counter, never reused), batch(u) the batch
                         that holds it now, a secret link code; status in_production or in_stock
label(u)               = label(s) + "-" + number(u) on 2 digits, on 3 for every unit of a start begun with 100 units or more
                         ("B-0147-03", "B-0158-001", "B-0158-112"); numbers past the width show all their digits
coded(b) ≤ units(b)    for every batch, at all times
window move of n       : takes the coded units of the batch with the lowest numbers first, then uncoded ones
joined batch           : hands all its coded units to the batch it joined
scan(u)                = move(batch(u), 1, next step) carrying u (INV-31's join rule; the batch's last unit: the batch moves on with
                         its number, or joins and leaves Progress); at the last phase a restock of 1 unit (Reference = the batch it is
                         in, Note "From production"), u in_stock
make codes             : for a batch's units with none (or positions from–to: coded first by number, then the others), at most 100
                         per print; at Start batch with the tick, every unit, at most 200 units in the start
```
- Codes are made only when asked. A unit put in stock counts in the start line's In stock like any Put in stock (INV-31). Undo batch
  makes the batch's codes stop working ("… was undone on …"). Undo restock leaves the unit in stock and off Progress.
- Lists of codes (one rule, server-side, `UnitCodeList`): a run of three or more "B-0149-01 to B-0149-06"; otherwise the first in full
  and the others as their numbers ("B-0147-01, 02, 04, 05, 07, 08 and 10"); past 10 codes, the first 10 and "and N more".
- Fast scanning (the device's choice, On unless the device saved Off) moves a unit or a whole batch at once, unless that unit, or that
  batch itself (`outcome = moved`), moved less than 2 minutes ago (the server checks); then the page asks first (INV-34, ADR-0032).

### Orders list: open orders and their totals (added 2026-10-21, S-50)

```
open(O)               = some line L of O has L.shipped < L.quantity        (otherwise O is "Shipped")
order stage(O)        = Σ stage(L) over O's lines, for To start, In cutting, Ready to ship and Shipped      (whole units)
open_orders           = number of the workshop's non-deleted orders with open(O)
to_start_total        = Σ to_start(L)      over every line L of every open order of the workshop
in_cutting_total      = Σ in_cutting(L)    over every line L of every open order of the workshop
ready_to_ship_total   = Σ ready_to_ship(L) over every line L of every open order of the workshop
```
- All whole numbers (integer SQL sums, cast to `int`; no BigDecimal). Deleted orders never count; another workshop's never do (R5).
- The list's search and Status filter ("Open orders" by default, "Shipped", "All orders") never change the four totals.
- An order's status on the list: "Not started" while no unit of any line has left To start, "Shipped" once every line is fully
  shipped (exactly when `open(O)` is false), "In progress" otherwise.

Worked example: Boutique Lina (Denim Jacket 50: To start 20, In cutting 20, Ready to ship 10; Denim Jeans 5-pocket 30 to start),
Concept Store Nour (Classic White T-shirt 120 to start) and Hotel Dar Said (Leather Tote 12, all shipped) → Open orders 2, To start
170, In cutting 20, Ready to ship 10. Marking 5 of Boutique Lina's jackets ready → In cutting 15, Ready to ship 15.

### Sizes (added 2026-11-06, INV-18, ADR-0028; replaces S-58, ADR-0015)

```
sizes(W)              = the sizes of workshop W, by position, then id
sizes(P)              = the sizes chosen for product P, in the order of sizes(P.workshop);  |sizes(P)| ≥ 1
one_size(P)           = sizes(P) is exactly W's flagged One size
suggested(W, C)       = the sizes category C suggests in workshop W, in list order; none set → W's One size
used_by(z)            = number of non-deleted products, any status, with size z
locked(P, z)          = reasons, in order: stock (finished(P, ·, z) ≥ 1 in a colour) · orders (a row of a non-deleted order,
                        delivered and cancelled included) · barcodes (a barcode of name_key(P), a colour of P and z) ·
                        production (a batch of P in z In production) · material quantities (a cell of a `by_variant` line of P in z, INV-16)
```
- A size taken off a product while `locked` is refused: "XL can't be taken off Denim Jacket: it has units in stock, is on orders and has
  barcodes." (one sentence per size, list order; "Size 36 can't …" for a digits-only name; "it" always before the first reason, "…: it
  is on orders."). With a size locked, One size can't be chosen ("XL is in use, …", "Sizes 36, 37 and 38 are in use, so One size can't
  be chosen."); with One size locked, no other size can ("One size is in use, so other sizes can't be chosen."). Several sizes or none → "Choose at least
  one size."; One size with another → "One size can't be combined with other sizes. Choose it alone, or choose other sizes.".
- Changing a product's category changes none of its sizes; a category no longer locks anything. A new size is on no product.
- A product added without sizes (`CreateProduct` with no `sizes` key) gets `suggested(W, its category)`.
- Renaming a size changes the variant SKUs that name it and no barcode.
- A size changes no figure unless a line of the product is By colour and size (INV-16, ADR-0027): then each size has its own
  composition, cost and capacity (see Formulas).
- Screens: the badge "One size" (the flagged size's name) · "Size M" · "Sizes S, M, L, XL" (2 to 6) · "Sizes XS to XXXL" (7 or more in an
  unbroken run of sizes(W)) · "Sizes XS, S, M and 4 more" (7 or more with gaps). "Can produce now" adds ", any mix of sizes" when
  |sizes(P)| > 1. Settings › Product categories' Suggests line uses the same rule without "Sizes" / "Size" ("XS to XXXL", "S, M, L,
  XL", "One size"). The server writes them; the frontend never works out a range.

### Orders by size (added 2026-10-22, S-60, S-61, ADR-0016)

```
quantity(L)           = Σ quantity(z)       over the size rows z of line L        (whole units; only sizes ordered have a row)
stage(L)              = Σ stage(z)          for In cutting, Ready to ship and Shipped
to_start(z)           = quantity(z) − in_cutting(z) − ready_to_ship(z) − shipped(z)    (as on the line; never stored)
size_mode(L)          = by_size        when L was recorded by size (L.by_size)
                      = one_size       when L wasn't and one_size(L.product)
                      = before_sizes   otherwise (recorded before sizes; its product now has sizes)
```
- A new line counts by size unless its product is One size; the flag is stored on the line; lines recorded before sizes keep "One size"
  for good (one row holding their quantity and stages). `one_size` and `before_sizes` lines keep the single "Quantity" field, the
  single "How many units?" field, and today's messages.
- **Saving an order** (`by_size`): each size takes a whole number 0 … 1 000 000 or nothing (nothing and 0 mean no row): "Enter a
  whole number from 0 to 1,000,000."; at least one unit on the line: "Enter at least one unit of <product>."; a line's total at most
  1 000 000: "A line can hold up to 1,000,000 units.". Only sizes of the line's list. A size keeps at least its started units: "<size>
  can't be less than the N units already in cutting, ready to ship or shipped.". A started line still can't be removed. When the
  product's sizes no longer match what was submitted (a size not of the line's list, or the product moved to other sizes meanwhile):
  "The sizes of <product> have changed. Enter its quantities again." and nothing is saved; the form then shows the product's sizes.
- **Moving units** (`by_size`): a number per size (nothing or 0 moves nothing in that size); every size empty → "Enter at least one
  unit to move."; not a whole number → "Enter a whole number of units."; each size at most what its stage holds: "You can move at most
  N units of <size>.". One size over its limit refuses the whole move: every size moves, or none. A size that isn't on the line:
  "The sizes ordered for <product> have changed. Enter the units again." (for the whole window) and nothing moves. The window
  checks each size's limit only on the server: the materials preview of Start cutting and Move back to To start is asked for the
  total, but its "at most N units" for the total never replaces the per-size message.
- **How a size is named in text** (S-60/S-61 fix round, human decision 2026-10-22): a letter size by its label ("S 10 · M 20",
  "…at most 20 units of M.", "M can't be less than…"); a size whose label is a number with a colon and the word "size" ("36: 4 ·
  37: 8", "…at most 20 units of size 36.", "Size 36 can't be less than…"). "A number" = the label is digits only. Applies to the
  Orders list, a material's history and the per-size messages; the size fields and table rows show the bare label.
- **Chips and per-size messages** (S-70, approved 2026-10-23): a size chip (under a line heading, the "In stock" figure) shows the
  bare label, [36 | 4], and is spoken as the text rule says, "36: 4". A per-size message that doesn't already name its size starts
  with it: "M: Enter a whole number from 0 to 1,000,000.", "Size 36: Enter a whole number of units."; a message that names it stays
  as it is ("You can move at most 20 units of M.", "M can't be less than…").
- **Cutting is per line, not per size.** Start cutting takes the materials of the total, exactly as one cut of that many units
  (the formulas of "Cutting and returning stock" with N = Σ units over the sizes); the short-stock check counts every size together.
  Move back to To start returns from the line's cuts for the total, latest cut first, whatever sizes those cuts held. Every size uses
  the same composition.
- The history entries of a move of a `by_size` line remember the sizes moved (size, label, units, in size order) and read
  "14 × Denim Jacket (S 4 · M 10)"; other entries have none.
- Every size uses the same composition (true of order cuts, which ended with ADR-0026). The Orders list's totals,
  filter and statuses read the line, so they add every size.

Worked example: Boutique Lina's Denim Jacket S 10 · M 20 · L 15 · XL 5 (line 50). Start cutting S 4 · M 10 → S 6 · 4, M 10 · 10, L 15 ·
0, XL 5 · 0, line To start 36 · In cutting 14; it takes 27.72 m Denim 12oz Indigo, 112 pc Metal shank button 17mm, 1,764 m Polyester
thread and 14 pc Woven brand label. With the button at 100 pc, S 10 · M 10 is refused (at most 12). Moving M 5 back returns 9.9 m,
40 pc, 630 m and 5 pc from the latest cut; M then reads To start 15 · In cutting 5.

### Finished stock (added 2026-10-23, S-56, ADR-0017)

```
finished(P, z)        = the units of product P on the shelf in size z          (whole units ≥ 0; a row only while ≥ 1)
in_stock(P)           = Σ finished(P, z) over every size z of sizes(P)         (shown with every size, 0 included, in size order)
update_stock(P, n_z)  : finished(P, z)' = n_z for every size z of sizes(P)     n_z whole, 0 … 1 000 000; an empty size counts as 0
```
- **A count, not a movement.** "Update stock" saves what was typed for every size; the last save wins, also over units S-57 adds in
  between (Q-H1). No history entry is written. "Enter a whole number from 0 to 1,000,000." under a size; if the product's sizes no
  longer match what was submitted: "The sizes of <product> have changed. Enter the stock again." and nothing is saved.
- **Changes no figure.** "Can produce now", the bottleneck, the unit cost, margin, the materials and their history, the Inventory value,
  sales and the dashboard are as before. Recording a sale or an order never changes finished stock.
- **Deleting a product deletes its finished stock.**
- Every writer (Update stock, Update product, Delete product, S-57's cancel) takes the product's row lock first.

Worked example: Denim Jacket S 3 · M 0 · L 5 · XL 2 → "In stock 10 units"; M set to 4 → 14 units, "Can produce now" still 112, unit cost
still TND 35.754. Leather Tote ("One size") with 4 → "In stock 4 units".

### Finished stock per colour (added 2026-10-31, INV-2, ADR-0019; amends "Finished stock")

```
finished(P, c, z)     = the units of product P on the shelf in colour c and size z      (whole units ≥ 0; a row only while ≥ 1)
in_stock(P, c)        = Σ finished(P, c, z) over every size z of sizes(P)
in_stock(P, z)        = Σ finished(P, c, z) over every colour c of colours(P)
in_stock(P)           = Σ in_stock(P, c)                                                (shown with every colour and size, 0 included)
update_stock(P, n_cz) : finished(P, c, z)' = n_cz for every colour c of colours(P) and size z of sizes(P), in one save
variants(P)           = |colours(P)| × |sizes(P)|
```
- **Moved in at INV-2:** the units a product had per size went into its first colour (list order); its other colours start at 0. There
  is no "No colour" stock.
- **Update stock** saves every colour at once (the last save wins): "<size>: Enter a whole number from 0 to 1,000,000." under a size;
  if the product's colours or sizes no longer match what was submitted, "The sizes or colours of <product> have changed. Enter the stock
  again." and nothing is saved. No history entry.
- **A colour with stock stays on its product:** taking it off on Edit product saves nothing and reads "<colour> has N units in stock, so
  it can't be removed from <product>. Set its stock to 0 first." ("1 unit" for one), one sentence per such colour in list order. A
  colour at 0 comes off as before; added back later, it starts at 0.
- Deleting a product deletes every colour's stock; every writer takes the product's row
  lock first. **Changes no figure**, as before: costing, "Can produce now", sales, orders and
  the dashboard.

Worked example: Black S 1 · M 0 · L 2 · XL 1, Indigo 2 · 0 · 3 · 1, Light wash 0 → Black 4, Indigo 6, Light wash 0, sizes 3 · 0 · 5 · 2,
"In stock 10 units", 3 colours × 4 sizes = 12 variants. Indigo M from 0 to 4 → Indigo 10, 14 units; "Can produce now" still 112.

### Restock of finished products (added 2026-11-02, INV-3, ADR-0022)

```
restock(R)            = { (P, c, z, n) }: n ≥ 1 units of product P in colour c and size z, for 1 to 50 products
record(R)             : finished(P, c, z)' = finished(P, c, z) + n for every line, in one save, all or nothing
units(R)              = Σ n over its lines                                              (stored: a restock is never edited)
can_undo(R)           = not undone and finished(P, c, z) ≥ n for every line whose product P isn't deleted
undo(R)               : finished(P, c, z)' = finished(P, c, z) − n for those lines; R is marked undone, never deleted
last_restock(P)       = the newest restock not undone with a line of P (date, then id), and Σ n of P's lines on it
```
- **Refused on save, nothing written:** a field not a whole number from 0 to 1,000,000 ("Indigo M: Enter a whole number from 0 to
  1,000,000."); finished + n over 1,000,000 ("Indigo M: This would put more than 1,000,000 units on the shelf."); a product with
  nothing typed; no unit at all; a 51st product; a product deleted or whose colours or sizes changed since the page.
- **Undo refused:** "This restock can't be undone: Denim Jacket in Indigo, size M, has 2 units on the shelf, fewer than the 8 it
  added. Set the right count with Update stock instead." (the first short variant: products by position, colours in list order,
  sizes in size order).
- **Changes no figure:** materials, "Can produce now", the unit cost, margin, sales, orders and the Inventory value. Draft and archived
  products are restocked like active ones. Update stock still sets counts and wins when saved after a restock.

Worked example: Denim Jacket Black 1 · 0 · 2 · 1, Indigo 2 · 0 · 3 · 1 (10 units). A restock of Indigo S 4 · M 8 · L 6 · XL 2 and
Black M 4 (24) → Black 1 · 4 · 2 · 1 = 8, Indigo 6 · 8 · 9 · 3 = 26, 34 units. Undone → back to 10.

### Colours (added 2026-10-30, INV-1, ADR-0018)

```
colours(W)            = the colours of workshop W, in list order: position, then name, then id
colours(P)            = the colours of product P, always in the list order of colours(P.workshop), whatever order they were picked in
used_by(c)            = number of non-deleted products with colour c, any status
```
- **Every workshop has its own list**, starting with the 20 defaults in this order: White WHT #FFFFFF, Ecru ECR #EFE6D2, Beige BEI
  #D8C3A0, Camel CAM #B98A57, Brown BRN #6B4A32, Grey GRY #8C8C8C, Charcoal CHA #3D3D42, Black BLK #1F1F23, Navy NAV #1F2A44, Indigo IND
  #3E4C7E, Light wash LWH #9DB3D1, Lilac LIL #B3A2D3, Pink PNK #E8A9B8, Red RED #B8282E, Burgundy BUR #6E1F2E, Rust RST #B5552B, Mustard
  MUS #D4A12A, Khaki KHA #A69F74, Olive OLV #5F6B3A, Forest green FGR #2F5A43. Workshops of before INV-1 got them from a migration, new
  ones get them at sign-up. Renaming a colour in one workshop changes nothing in another; two workshops may each have IND.
- **A colour is never removed** (no delete, archive or restore). Its name, swatch and position can change; its **code never does**.
- **Every product has at least one colour** ("Choose at least one colour."), whatever its status. Products recorded before INV-1 got
  their workshop's first colour (White). A colour with units in stock can't be taken off a product (INV-2, see
  "Finished stock per colour").
- **Colours change no figure** unless a line of the product is By colour and size (INV-16, ADR-0027): unit cost, "Can produce now",
  the bottleneck, next limit, margin, finished stock, orders, sales and the dashboard are as before. A colour taken off a product
  loses its cells in the same save; a colour added has none. Nor unless a material of the product is kept per colour (INV-21,
  ADR-0029): then each colour reads that colour's stock and cost.
- The materials' "Colour" field stays free text ("Antique brass"); it is not a colour of this list.

### Barcodes (added 2026-10-31, INV-8, ADR-0020)

```
name_key(n)           = n trimmed, every run of spaces as one space, in small letters (mb_strtolower); accents kept
                        ("denim jacket" = "  Denim   Jacket " = "DENIM JACKET"; "Écru" ≠ "Ecru"; "Denim Jackets" ≠ "Denim Jacket")
tidy(n)               = n trimmed, every run of spaces as one space, capitals kept            (the new name in the AC-5 sentence)
barcode(W, k, c, z)   = the one number of workshop W that stands for name key k, colour c and size z, or none
barcode(P, c, z)      = barcode(P.workshop, name_key(P.name), c, z)       for every colour c of colours(P) and size z of sizes(P)
missing(P, c)         = number of sizes z of sizes(P) with no barcode(P, c, z);   missing(P) = Σ missing(P, c)
with_barcode(P)       = variants(P) − missing(P)
shared_with(P, c, z)  = the other non-deleted products Q of the workshop, any status, with barcode(Q, c', z') = barcode(P, c, z)
                        for a colour c' of Q and a size z' of Q's list; by SKU, then id
variant_sku(P, c, z)  = P.sku + "-" + c.code + "-" + z.label       ("PRD-JKT-001-IND-S", "PRD-SNK-003-BLK-38")
                      = P.sku + "-" + c.code                        for a "One size" product ("PRD-TOT-001-CAM"); never stored
in_store(n)           = "2" + n on 11 digits + check digit          serial n from 1 to 99,999,999,999
                        (1 → 2000000000015, 2 → 2000000000022, 3 → 2000000000039, 4 → 2000000000046, 5 → 2000000000053)
check_digit(d1…d12)   = (10 − (Σ d_i × (1 if i odd else 3)) mod 10) mod 10                 (4006381333931 is valid)
```
- **A barcode is a number plus the names it stands for.** Each number is given once per workshop, for one colour and one size, and
  never changes. One name, colour and size has at most one number. Two workshops can each have 2000000000015.
- **Generate** (all or nothing, archived and draft products too): for the variants asked, in colour order then size order, a variant
  whose name, colour and size already has a number is "already used"; each other takes the next serial of the workshop's counter
  (`workshops.last_barcode_serial`, the last serial given). A failure saves nothing and the counter stays.
- **Toasts** (by how many were asked, not by the button): several: "4 barcodes generated for Denim Jacket."; some already made: "6
  barcodes ready for Denim Jacket: 5 new, 1 already used by PRD-JKT-002."; all: "4 barcodes ready for Denim Jacket: all already used
  by PRD-JKT-002."; one asked: "Barcode generated for Light wash S." / "Barcode ready for Light wash S: already used by PRD-JKT-002.".
  The holders are the non-deleted products showing those numbers, each once, by SKU; none left → "by …" is dropped ("…1 already
  used.", "…all already used.", "…: already used.").
- **A rename keeps the barcodes**: for every colour and size the product has after the save, a barcode of the old name that the new
  name lacks gets the new name too; the old name keeps it. A colour taken off before or in the same save is not carried. Capitals or
  spaces only: nothing written. **Delete product** and taking a colour off keep the barcodes under the name; they come back on any
  product of that name with that colour and size.
- **A rename is refused** when, for a colour and size the product has after the save, the old and the new name each have a number and
  the numbers differ: "Trucker Jacket already has its own barcodes for Indigo S and L, so Denim Jacket can't take that name. Choose
  another name." (one: "…its own barcode for Indigo S, so …"), on `name`, nothing saved. Same number under both, or a number under
  only one of them: no clash.
- **Variant lists** (one rule, server-side, `VariantNames`): grouped by colour in colour order, each colour followed by its sizes in
  size order, joined with ", " and " and " ("Black M and L, and Light wash S, M, L and XL"; two colours: "Black M and L, and Light
  wash S"; one: "Light wash S, M, L and XL"). Digit-only sizes: "Light wash sizes 36, 37 and 38", one "Light wash size 36". "One size":
  the colours only ("Camel and Rust"). With the limit (AC-5 only): beyond three colours the first three, then ", and 2 more colours"
  ("and 1 more colour"). One variant: "Light wash S", "Light wash size 36", "Camel".
- **SKU lists**: one to three SKUs in full ("PRD-JKT-002", "PRD-JKT-002 and PRD-JKT-007", "PRD-JKT-002, PRD-JKT-007 and PRD-JKT-009");
  four or more: the first two and "and N more" ("PRD-JKT-002, PRD-JKT-007 and 3 more").
- **Changes no figure**: costing, "Can produce now", finished stock, orders, sales and the dashboard are as before.

Worked example: Denim Jacket (Black, Indigo, Light wash × S, M, L, XL) with Black and Indigo made and Light wash not → missing 4 (Light
wash 4), with a barcode 8, missing names "Light wash S, M, L and XL"; the first four numbers of a new workshop
are 2000000000015, 2000000000022, 2000000000039 and 2000000000046. Renamed "Trucker Jacket" while another Trucker Jacket has its own Indigo S and L → refused with the
sentence above; a Trucker Jacket with Light wash S only → renames fine and then shows that barcode.

## Precision and rounding (non-negotiable, see ADR-0002)

1. **Never use floats** for money or quantities: no `float` casts, no `(float)`, no `+`/`*` on numeric strings in PHP, and no `Number(x) * y` in TypeScript.
2. **PHP**: use `Brick\Math\BigDecimal` (already a Laravel dependency). Build values from strings: `BigDecimal::of('1.8000')`.
3. **Storage scales**: `unit_cost`, `labor_cost`, `overhead_cost` → `decimal(12,4)`; quantities → `decimal(14,4)`; `waste_percent` → `decimal(5,2)`.
   Eloquent casts: `'decimal:4'` / `'decimal:2'`. These return **strings**.
4. **Intermediate maths is exact** (BigDecimal multiply/add keep full scale). Do not round mid-calculation.
5. **Serialization**: every money/quantity output is a **string with scale 4**, rounded half-up (`RoundingMode::HalfUp`; brick/math 1.x enum cases are PascalCase), for example `"35.7540"`.
   Percentages use scale 2. `max_producible` is an **integer** (or `null`).
6. **Capacity** uses `dividedBy($required, 0, RoundingMode::Down)`, which floors positive values. Never round capacity up.
7. **Display only** (frontend): format with `Intl.NumberFormat(locale, { style: 'currency', currency })` from shared props.
   Money is shown with the **currency's own ISO minor-unit digits** (TND 3, EUR 2, JPY 0; decided 2026-10-08, F-10).
   Per-unit material costs below one minor unit (TND 0.001, EUR 0.01) show 4 decimals (`<Money precise>`).
   Display rounding never feeds back into calculations: the server values stay scale-4 strings.

## Edge cases (each one needs a test)

| Situation | Result |
|---|---|
| BOM is empty | `material_cost = "0.0000"`, `unit_cost = labor + overhead`, `max_producible = null`, `bottleneck = null`. UI: "No composition defined" |
| A required material has `quantity_on_hand = 0` | `max_producible = 0`, bottleneck = that material |
| Stock smaller than one unit's need | `max_producible = 0` |
| Same material on two lines (shouldn't happen, DB-unique) | requirements **summed** before dividing |
| `waste_percent = 0` | `effective_qty = quantity` |
| Very small quantities (e.g. thread 0.0001 m) | no precision loss; exact BigDecimal maths |
| Very large capacity (e.g. 1 000 000 / 0.0001) | integer result fits in PHP int and JS safe integer range |
| Ties for bottleneck | lowest name, then lowest id (deterministic) |
| `unit_cost = 0` material | allowed, contributes 0 to cost but still limits capacity |
| Archived / draft products | still calculated; status is display/filter only |
| Overhead left blank on Add/Edit product | saved as `0.0000`; `unit_cost = material_cost + labor_cost`; capacity, bottleneck and next limit unaffected (decided 2026-10-14, D-8) |
| Cut a product with an empty BOM | allowed; nothing taken, no history entry; moving those units back returns nothing |
| Composition changed between a cut and its return | the cut's remembered amounts come back, not the new composition's |
| Material deleted, or its unit changed, between a cut and its return | nothing back for it ("Deleted, not returned" / "Unit changed, not returned"); the other materials come back |
| Delete an order with units in cutting or ready to ship | refused; nothing deleted (also when someone starts cutting while Delete is confirmed) |
| Two people cut from the same stock at once | the second check sees the stock left by the first (row locks, ADR-0014) |
| Every line `same` | Every variant has today's figures; guaranteed = best = `max_producible(P)` |
| A variant with no line at all (e.g. Black when only an Indigo-only line exists) | `max_producible(P, v) = null`, left out of guaranteed and best; a colour whose every size is null reads "No composition" |
| A colour whose material has 0 on hand | that colour's variants = 0; `guaranteed(P) = 0`, `best(P)` may still be > 0 |
| A colour taken off the product | its cells are deleted in the same save |
| A colour added to the product | no cells: its variants use only the `same` lines |
| A size with a cell taken off the product | refused: "has material quantities" (INV-18's size lock, fifth reason) |
| Undo a batch of an old (before INV-16) start | same figures as before |
| Start a mixed grid where rounding would hide a shortfall | refused: the check is on the unrounded total |
| Every material one stock | Every figure as before INV-21 |
| A product colour the material doesn't have | that colour's variants make 0, bottleneck the material, missing; no cost with cost per colour |
| A `same` line on a per-colour material | each variant takes from its own colour's stock |
| Start batch in two colours of one material | checked and rounded per colour; one remembered take per colour |
| Undo a batch started before INV-21 | the same figures as before |
| Material switched between a start and its undo | into one stock, or into the batch's colour if the material has it; else nothing back |
| Switch to per colour with stock | the stock goes to the chosen colour; logged "Split by colour · Indigo 250 m", the ledger records both sides |
| Switch back to one stock | the colours' total becomes the one stock, logged "Joined into one stock · 290 m"; the colour rows go, their entries stay |
| Per-colour material, no reorder level, a colour at 0 | In stock (Low needs a reorder level); Out only when every colour is at 0 |

## Validation rules (inputs)

- Material: `unit_cost` ≥ 0 (max 4 decimals), `quantity_on_hand` ≥ 0 (max 4 decimals), `reorder_level` nullable ≥ 0.
- BOM line: `quantity` > 0 (max 4 decimals) on a `same` line; `waste_percent` 0 ≤ x < 100 (max 2 decimals); `material_id` exists in the product's workshop, not soft-deleted, `distinct` within the product.
- Product: `labor_cost` required, ≥ 0 (max 4 decimals). `overhead_cost` **optional**, ≥ 0 (max 4 decimals): blank or missing is saved as `0`
  and counts as 0 in the unit cost; a typed value follows the same rules (decided 2026-10-14, D-8, S-43). An empty BOM is allowed (e.g. a draft).
  `selling_price` nullable ≥ 0 (max 4 decimals).
- A material referenced by any non-deleted product **cannot be deleted** (`MaterialInUseException`).
- Sale: `product_id` exists in the workshop, not soft-deleted, status `active`; `quantity` integer 1 … 1 000 000; `unit_price` ≥ 0 (max 4 decimals);
  `sold_on` a date ≤ today; `note` nullable, ≤ 255 chars.
- Restock: `quantity` > 0 (max 4 decimals); `unit_price` ≥ 0 (max 4 decimals); `received_on` a date ≤ today; `reference` nullable, ≤ 64 chars;
  `update_unit_cost` boolean (default true).
- Move units (S-49, S-53): `units` integer ≥ 1 ("Enter a whole number of units, at least 1.") and ≤ the units the stage holds now
  ("You can move at most N units."); for Start cutting also ≤ `max_producible(P)` when the BOM isn't empty, and the product not deleted.
- Photo (material or product): optional file, JPG / PNG / WebP only (no SVG), max 4 MB (4096 KB); `remove_photo` boolean. One photo per item.
- SKUs are unique per workshop among non-deleted items; unit and category names per workshop, ignoring capitals (S-45). An id of another
  workshop is refused exactly like an id that doesn't exist.
- Deleting an account deletes only the person; the workshop's records stay.
- Colour (INV-1): `name` required, ≤ 32 characters, unique in the workshop ignoring capitals ("You already have a colour named
  "Indigo"."); `code` (on create only) put in capitals, `^[A-Z0-9]{2,4}$` ("Enter 2 to 4 capital letters or digits, such as IND."),
  unique in the workshop ("Code IND is already used by Indigo."); `swatch` put in capitals, a "#" added before 6 hex digits typed
  without one, `^#[0-9A-F]{6}$` ("Enter a colour code like #3E4C7E."); `position` nullable, whole number 0 … 32 767 ("Enter a whole
  number from 0 to 32,767, or leave it empty."; empty = last). Product: `colours` at least one id of the workshop's colours, distinct.
- Composition line: `quantity_mode` `same` or `by_variant`. `same`: `quantity` as today. `by_variant`: `quantities[colourId][sizeId]`
  each empty or 0 (no cell) or > 0 up to 1,000,000 with max 4 decimals; only colours and sizes the save leaves on the
  product; at least one cell; at most 2,000 cells per product over all its lines. When the product's colours or sizes no
  longer match the submitted grid, nothing is saved ("The sizes or colours of <product> have changed. Enter its quantities again.").
- Material (INV-21): `stock_mode` `single` or `per_colour`; `cost_mode` `same` or `per_colour`, and `same` with one stock. Per colour:
  `colours` at least one, each a colour of the workshop, distinct; each `quantity_on_hand` ≥ 0 with up to 4 decimals; with cost per
  colour each `unit_cost` required, ≥ 0, up to 4 decimals. A colour leaves only at 0 and with no history entry.
- Restock per colour (INV-21): `lines` keyed by every colour of the material (else "The colours of <material> have changed. Enter the
  quantities again."); each quantity empty or > 0 with up to 4 decimals; at least one; a price per received colour with cost per
  colour, one price otherwise.

## Worked example — use as a golden test (backend unit test + frontend display test)

**Denim Jacket** (`labor_cost = 12.0000`, `overhead_cost = 3.5000`)

| Material | Unit | Unit cost | Qty / unit | Waste % | Effective qty | Line cost | Stock | Units possible |
|---|---|---|---|---|---|---|---|---|
| Denim 12oz Indigo | m | 8.5000 | 1.8000 | 10.00 | 1.9800 | 16.8300 | 250.0000 | ⌊250 / 1.98⌋ = **126** |
| Metal shank button 17mm | pc | 0.3500 | 8.0000 | 0.00 | 8.0000 | 2.8000 | 900.0000 | ⌊900 / 8⌋ = **112** |
| Polyester thread | m | 0.0040 | 120.0000 | 5.00 | 126.0000 | 0.5040 | 20000.0000 | ⌊20000 / 126⌋ = **158** |
| Woven brand label | pc | 0.1200 | 1.0000 | 0.00 | 1.0000 | 0.1200 | 400.0000 | **400** |

- `material_cost = 16.8300 + 2.8000 + 0.5040 + 0.1200 = "20.2540"`
- `unit_cost = 20.2540 + 12.0000 + 3.5000 = "35.7540"` → displayed as **TND 35.754** with the installation default TND (locale `en`, 3 decimals per rule 7),
  or **€35.75** with EUR
- `max_producible = min(126, 112, 158, 400) = 112`
- `bottleneck = Metal shank button 17mm`

Variant checks:
- Set button stock to `7.0000` → `max_producible = 0`, bottleneck = button.
- Remove all lines → `material_cost = "0.0000"`, `unit_cost = "15.5000"`, `max_producible = null`.
- Overhead left empty (`0.0000`) → `unit_cost = "32.2540"`, at selling price `89.0000` `margin.amount = "56.7460"`, `margin.percent = "63.76"`;
  `max_producible = 112`, bottleneck = button (unchanged).

## Worked example per colour and size (INV-16, ADR-0027) — golden test

A domain-level example: the pure calculator is given these eight variants (real products take the sizes S · M · L · XL
since INV-18, as INV-16's card example does).
Denim Jacket in Indigo and Black, sizes S, M, L, XL; labor 12.0000, overhead 3.5000. Lines: *Denim 12oz Indigo* (8.5000/m, stock 250,
waste 10 %) by colour and size, Indigo only: S 1.6000 · M 1.8000 · L 2.0000 · XL 2.2000; *Denim 12oz Black* (8.5000/m, stock 40, waste
10 %), Black only, the same four quantities; button, thread and label `same` as in the main example.

| Variant   | Denim eff. qty | Unit cost | Denim units possible | Can produce | Bottleneck              |
| --------- | -------------- | --------- | -------------------- | ----------- | ----------------------- |
| Indigo S  | 1.7600         | 33.8840   | 142                  | 112         | Metal shank button 17mm |
| Indigo M  | 1.9800         | 35.7540   | 126                  | 112         | Metal shank button 17mm |
| Indigo L  | 2.2000         | 37.6240   | 113                  | 112         | Metal shank button 17mm |
| Indigo XL | 2.4200         | 39.4940   | 103                  | 103         | Denim 12oz Indigo       |
| Black S   | 1.7600         | 33.8840   | 22                   | 22          | Denim 12oz Black        |
| Black M   | 1.9800         | 35.7540   | 20                   | 20          | Denim 12oz Black        |
| Black L   | 2.2000         | 37.6240   | 18                   | 18          | Denim 12oz Black        |
| Black XL  | 2.4200         | 39.4940   | 16                   | 16          | Denim 12oz Black        |

- Indigo: guaranteed 103 (binding XL, Denim 12oz Indigo), best 112. Black: guaranteed 16 (XL, Denim 12oz Black), best 22.
  Product: guaranteed 16, best 112, unit cost 33.8840 to 39.4940. Indigo M matches the main example exactly.
- Start batch Indigo M 6 · Indigo L 10 · Black S 5 (21 units): Denim 12oz Indigo 6 × 1.98 + 10 × 2.2 = **33.8800 m**, Denim 12oz Black
  5 × 1.76 = **8.8000 m**, button 168 pc, thread 2,646 m, label 21 pc. Undoing the Indigo L batch gives back 22.0000 m of Indigo denim,
  80 pc, 1,260 m and 10 pc, and nothing of the Black denim.

## Worked example per colour of a material (INV-21, ADR-0029) — golden test

Denim 12oz, per colour, Indigo 250 m at 8.5000, Black 40 m at 9.2000 (reorder 100): total 290, status `low` (Black), stock value
2125.0000 + 368.0000 = **2493.0000**. The Denim Jacket's denim line by colour and size (S 1.6 · M 1.8 · L 2.0 · XL 2.2, waste 10 %)
on it gives INV-16's capacities (Indigo 112 · 112 · 112 · 103, Black 22 · 20 · 18 · 16); Black M costs **37.1400** (margin 51.8600,
58.27 %), Indigo M 35.7540; unit cost range **33.8840–41.1880**; by colour the denim covers Indigo **103–142** and Black **16–22**
units. A `same` line of 1.8 m on it: Indigo 126, Black 20 units covered, and the jacket is limited to 20, in Black.
Start Indigo M 6 · Indigo L 10 · Black S 5: Indigo takes 33.8800 m (216.1200 left), Black 8.8000 m (31.2000 left); undoing Indigo L
gives back 22.0000 m to Indigo, nothing to Black. Keeping Indigo's cost for every colour: stock value **2465.0000**.

## Where it lives in code

- Pure maths: `app/Domain/Costing/` (`BomLine`, `LineCost`, `CostBreakdown`, `ProductionCapacity`, `CostingCalculator`). It must not import `Illuminate\*`.
- Eloquent adapter: `app/Services/Costing/ProductCostingService` maps a `Product` with `components.material` eager-loaded into `BomLine[]`.
- Serialization: `CostBreakdownResource` and the `cost` and `capacity` keys of `ProductResource` / `ProductListResource`.
- TS contract: `resources/js/types/domain.ts` (`CostBreakdown`, `Capacity`, `Decimal = string`).
- Display: `resources/js/lib/format.ts`, `components/shared/money.tsx`, `components/shared/capacity-badge.tsx`.
- Added 2026-10-08 (UI-first track): `App\Domain\Costing\MarginCalculator` (margin), `CostingCalculator::capacityWithout()` (next limit),
  `App\Domain\Sales\SalesCalculator` (sale total, period summary, top products, percent of top), `App\Enums\SalesPeriod::range()` (period dates).
  Eloquent adapters (Phase 3, 2026-10-13): `App\Services\Costing\MaterialUsageService` (usage and next limit of a material),
  `App\Services\Products\ProductCatalog` (dashboard "can't produce" figures), `App\Services\Sales\SalesReport` (sales log totals, period
  summary, top products; SQL sums only the integer `quantity`). The preview layer `App\Mock` is gone (ADR-0006, S-17).
- Added 2026-10-16 (S-53, ADR-0014): `CostingResult::$requirements` (`MaterialRequirement`, F-41: the summed need per material, rounded
  and exact), `App\Domain\Stock\CuttingCalculator` (take and return), `App\Actions\Orders\MoveOrderLineUnits` with
  `TakeMaterialsForCut` and `ReturnMaterialsFromCuts`, `App\Services\Orders\CuttingPreview` (the move window's materials table).
- Added 2026-10-21 (S-50): `Order::open()` / `Order::shipped()` scopes and `App\Enums\OrderStatusFilter` (the Orders list filter),
  `App\Services\Orders\OrderBook::openTotals()` (the four list totals, one integer SQL sum over the open orders).
- Added 2026-10-21 (S-58, ADR-0015): `App\Models\SizeList` / `Size`, `ProductCategory::sizeList()`, `App\Services\Products\SizeLists`
  (the lists, once per request), `SizeListResource`, `App\Services\Products\ProductSizeLock::refusal()` (the AC-4 lock).
- Added 2026-10-22 (S-60, S-61, ADR-0016): `App\Models\OrderLineSize`, `App\Models\Concerns\HasStageCounts` (To start and started for
  lines and sizes), `App\Enums\OrderLineSizeMode`, `App\Services\Orders\OrderLineSizing` (how a line counts), `SyncOrderLines` and
  `MoveOrderLineUnits` (the only writers of size rows and the line's sums).
- Added 2026-10-23 (S-56, ADR-0017): `App\Models\ProductSizeStock`, `App\Services\Products\FinishedStock` (the only reader: every size,
  0 included, and the total), `FinishedStockResource`, `App\Actions\Products\UpdateFinishedStock` (the "Update stock" writer) and the
  stock reason of `ProductSizeLock::refusal()`.
- Added 2026-10-30 (INV-1, ADR-0018): `AppModelsColour`, `Product::colours()`, `AppActionsColoursCreateDefaultColours` (the 20,
  for new workshops), `CreateColour` / `UpdateColour`, `AppActionsProductsSyncProductColours`, `ColourResource`.
- Added 2026-10-31 (INV-2, ADR-0019): `colour_id` on `ProductSizeStock`, `FinishedStock::of()` per colour (`FinishedStockLevel::$colours`),
  `UpdateFinishedStock` (`stock[colourId][sizeId]`), `App\Services\Products\ProductColourLock` (the colour lock).
- Added 2026-10-31 (INV-8, ADR-0020): `App\Domain\Barcodes\{Ean13,NameKey,VariantSku,VariantNames}`, `App\Models\{Barcode,BarcodeName}`,
  `App\Services\Products\ProductBarcodes`, `App\Actions\Barcodes\{GenerateBarcodes,AddNameToBarcodes}`, `App\Services\Barcodes\RenameClash`,
  `ProductBarcodesResource`; frontend `lib/ean13.ts` and `components/shared/barcode.tsx` (the picture only).
- Added 2026-11-06 (INV-18, ADR-0028): `App\Models\Size` per workshop
  (`ordered()`, `is_one_size`), `product_sizes`, `product_category_sizes`, `App\Services\Products\ProductSizes` (the one reader),
  `App\Domain\Sizes\SizeLine` (badge and Suggests line), `App\Services\Products\ProductSizeLock` (per size), `App\Actions\Sizes\{CreateSize,
  UpdateSize,CreateDefaultSizes}`, `App\Actions\Products\SyncProductSizes`; `SizeList`, `SizeLists` and `SizeListResource` are gone.
- Added 2026-11-07 (INV-16, ADR-0027): `App\Enums\ComponentQuantityMode`, `App\Models\{ProductComponentQuantity,ProductionCutVariant,
  ProductionCutVariantMaterial}`, `App\Domain\Costing\{VariantCosting,VariantLine,VariantCostingResult,VariantResult,ColourCapacity,
  MaterialSpan}` (per-variant cost and capacity, guaranteed and best, ranges), `CuttingCalculator::takeVariants()` /
  `giveBackFromGroup()` with `VariantUnits` and `CutGroup`, `ProductCosting::$variants` / `best()`, the fifth reason of
  `ProductSizeLock`.
- Added 2026-11-09 (INV-21, ADR-0029): `App\Enums\{MaterialStockMode,MaterialCostMode}`, `App\Models\MaterialColour`
  (`material_colours`), `stock_movements.colour_id` / `entry_group`, `production_cut_materials.colour_id`,
  `App\Actions\Materials\MaterialStockWriter` (the only writer of a material's quantities and costs), `StockLedgerVerifier` per colour,
  `VariantLine`'s colour stock and `BomLine::$stockColourId`.
- Added 2026-11-14 (INV-31, ADR-0030): `production_batches.start_id` / `joined_into_id`, `ProductionBatchStatus::Joined`,
  `App\Services\Production\JoinTarget` (the join target of a move), `App\Services\Production\StartLines` (the start line).
- Added 2026-11-14 (INV-17, ADR-0031): `App\Models\ProductionUnit` (`production_units`), `App\Enums\{ProductionUnitStatus,UnitLabelSize}`,
  `App\Actions\Production\{MakeUnitCodes,ScanUnit}`, `App\Services\Production\{UnitCodeList,UnitLabelSheet,ProductionUnits}`.
