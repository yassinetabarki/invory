# Invory — Architecture

> Owner: **tech-lead** agent. Any change to this document goes through an ADR in [`docs/adr/`](adr/).
> Last updated: 2026-12-08 (the public TV routes, INV-27/INV-40, and the restock marker, [ADR-0022](adr/0022-restocks-of-finished-products.md); earlier: one workshop per account, S-44/S-45/S-46, [ADR-0013](adr/0013-one-workshop-per-account.md); earlier: reference data in the database, S-21, [ADR-0008](adr/0008-reference-data-in-database.md))

## 1. Product in one paragraph

Invory is a costing tool for fashion products such as garments, shoes, bags and accessories. Users keep an
**inventory of primary materials** (fabric, trims, thread, leather, soles, labels, packaging…) with stock and
cost per unit. They define **final products** and the **bill of materials (BOM)** that composes each one.
The app then answers two questions for every product:

1. **What does one unit cost to make?** (materials + waste + labor + overhead)
2. **How many units can we produce right now** with the stock on hand, and **which material is the bottleneck**?

## 2. Tech stack (pinned)

| Layer | Choice | Notes |
|---|---|---|
| Runtime | PHP ≥ **8.3** (native 8.3 in dev; CI tests 8.3 and 8.5), Node **24** | Code must run on the lowest PHP in use (8.3). |
| Backend | **Laravel 13** | Laravel has no LTS since v6. v13 is the current major: bug fixes until Q3 2027, security fixes until Q1 2028. See [ADR-0001](adr/0001-stack.md). |
| Glue | **Inertia 3** (`inertiajs/inertia-laravel`, `@inertiajs/react`) | Server-side routing and controllers; React renders pages. No separate REST API in the MVP. |
| Frontend | **React 19** + **TypeScript** (strict) + **React Compiler** | From the official Laravel React starter kit. |
| Styling/UI | **Tailwind CSS 4** + **shadcn/ui** (Radix) + lucide icons + sonner toasts | |
| Typed routes | **Laravel Wayfinder** | Generates TypeScript functions for every controller action and named route. |
| Auth | **Laravel Fortify** (starter kit) | Login, registration, password reset, 2FA. One workshop per account ([ADR-0013](adr/0013-one-workshop-per-account.md)): registration creates the workshop. |
| Tooling (FE) | **Vite+** (`vp`): Vite 8, Oxlint, Oxfmt, **Vitest**; **pnpm 12.16.1** is the only package manager (`packageManager`, one lock file `pnpm-lock.yaml`, [ADR-0033](adr/0033-pnpm-only.md)) | `npm run check`, `npm run types:check`, `npx vp test` (install with `pnpm install --frozen-lockfile`) |
| Tooling (BE) | **Pest 4**, **Larastan**, **Pint** | `composer test` |
| Database | **PostgreSQL** (Docker in dev, and production). SQLite in-memory for the fast test suite only. | Write portable SQL only. The parity suite runs on PostgreSQL locally (`composer test:pgsql`) and in CI. |
| Dev environment | Native PHP 8.3 + Composer (app on `php artisan serve` :8000 via `composer dev`, tooling, agents) + **Docker Compose** for PostgreSQL and Mailpit only | See [ADR-0012](adr/0012-dev-docker-db-and-mail-only.md) and [SETUP.md](SETUP.md). |
| AI tooling | **Laravel Boost** (MCP server + guidelines + skills) | Version-aware docs search, DB schema, logs. |

## 3. Architectural style

A **modular monolith, Laravel-conventional**: standard Laravel folders, plus three additions that keep the
code testable and ready to scale.

1. **Actions** (`app/Actions/<Module>/`): one class per write use case (`CreateMaterial`, `UpdateProduct`…).
   Controllers stay thin, and the same actions can later be reused by a REST API, CLI commands, imports or queued jobs.
2. **Pure costing domain** (`app/Domain/Costing/`): plain PHP with no Laravel, no Eloquent and no I/O. It holds
   all cost and capacity maths, so it can be unit-tested exhaustively without a database. See [ADR-0004](adr/0004-pure-costing-domain.md).
3. **Explicit contract** between backend and frontend: API Resources on the PHP side, mirrored by
   `resources/js/types/domain.ts` on the TS side. Pest tests (`assertInertia`) check the contract.

```
 Browser ── React 19 page (resources/js/pages/**)
    │  Inertia visit / form submit (Wayfinder-typed URL)
    ▼
 routes/web.php ── auth + verified middleware
    ▼
 Controller (thin) ── FormRequest (validate + authorize via Policy)
    │                        │
    │ reads                  │ writes
    ▼                        ▼
 Query / Eloquent      Action (use case, DB::transaction)
    │                        │
    ▼                        ▼
 ProductCostingService ──► Domain\Costing\CostingCalculator (pure PHP, BigDecimal)
    │
    ▼
 API Resource(s) ──► Inertia::render('module/page', props) ──► React page
```

### Layer rules (enforced by Pest `arch()` tests and by review)

| Layer | May depend on | Must NOT |
|---|---|---|
| `Domain/Costing` | PHP + `brick/math` only | import `Illuminate\*`, models, facades, `config()` |
| `Actions` | Models, Domain, Enums, Exceptions | read the HTTP request, return responses |
| `Http/Controllers` | Actions, Services, Resources, Requests | contain business rules, run raw queries, call `DB::` |
| `Http/Requests` | Enums, Rules, Policies | mutate data |
| `Http/Resources` | Models, Domain result objects | run queries (relations must be eager-loaded first) |
| `Models` | Workshop models use `BelongsToWorkshop` (global scope + stamping); workshop-limited validation goes through `App\Validation\WorkshopRule` | bypass the scope (`withoutGlobalScope(s)`, raw `DB::table()` on workshop tables, `Rule::exists/unique` on them outside `WorkshopRule`) |
| React `pages/` | components, hooks, types, Wayfinder | contain business maths (cost/capacity come from the server) |

## 4. Domain model

```
 ┌──────────────┐ 1      * ┌──────────────┐
 │   Workshop   │──────────│     User     │   Every row below also belongs to exactly one workshop (`workshop_id`, ADR-0013)
 └──────────────┘          └──────────────┘
 ┌──────────────┐ 1      * ┌────────────────────┐ *      1 ┌──────────────┐ 1      * ┌────────────────┐
 │   Product    │──────────│  ProductComponent  │──────────│   Material   │──────────│ StockMovement  │
 │ (final item) │          │     (BOM line)     │          │(primary item)│          │   (history)    │
 └──────────────┘          └────────────────────┘          └──────────────┘          └────────────────┘
        │ 1
        ├─────────────────────────────┐
        │ *                           │ *
 ┌──────────────┐          ┌────────────────────┐ *      1 ┌──────────────┐
 │     Sale     │          │     OrderLine      │──────────│    Order     │
 └──────────────┘          │ (product + units,  │          │   (client)   │
  (does not change         │  stage counts)     │          └──────────────┘
   material stock)         └────────────────────┘
                                    │ 1
                                    │ *
                           ┌────────────────────┐ 1      * ┌──────────────────────┐ *      1  Material
                           │    OrderLineCut    │──────────│ OrderLineCutMaterial │──────────
                           │ (one Start cutting)│          │ (per unit + taken)   │
                           └────────────────────┘          └──────────────────────┘
```
Status (2026-11-09): INV-21 lets a material keep its stock, and optionally its cost, **per colour** of Settings › Colours
(`material_colours`, ADR-0029); a product's colour reads its material's stock and cost of that colour, and Start batch takes and gives
back per colour.
Status (2026-11-07): INV-16 lets a composition line be **By colour and size** (`product_components.quantity_mode`, cells in
`product_component_quantities`, ADR-0027): every figure is worked out per colour × size and summed up as guaranteed / best and
ranges; Start batch remembers its per-unit amounts per colour and size (`production_cut_variants`).
Status (2026-11-02): INV-3 records each restock of finished products in `product_restocks` and `product_restock_lines` (ADR-0022);
saving adds to `product_size_stocks`, Undo takes the units back off and marks the restock undone.
Status (2026-10-31): INV-2 counts the finished units per colour and size: each `product_size_stocks` row names a colour too
(ADR-0019); a colour with stock can't be taken off its product.
Status (2026-10-23): S-56 keeps the finished units of a product on the shelf, per size, in `product_size_stocks` (ADR-0017); nothing
but "Update stock" (and, from S-57, a cancelled order) changes them, and no figure reads them.
Status (2026-10-22): S-60 and S-61 count every order line by size: one `order_line_sizes` row per size ordered, the line keeping the
sums (ADR-0016); moves go size by size, a cut still takes the materials of all its units together.
Status (2026-10-16): S-49 adds stage counts to `order_lines` (To start is derived); S-53 makes "Start cutting" take materials out of stock
and "Move back to To start" return them, remembering each cut in `order_line_cuts` / `order_line_cut_materials` (ADR-0014). Nothing else
an order does touches stock, sales or any figure.
Status (2026-10-15): `orders` and `order_lines` (S-48) hold a client's orders.
Status (2026-10-13): every table above is real: `sales` (S-14-BE), `stock_movements` (S-16-BE), `photo_path` on materials and products
(S-15-BE). The preview layer is gone (S-17). Demo data: `DemoCatalogSeeder` (materials) → `DemoProductsSeeder`, then `DemoSalesSeeder`.
Status (2026-10-09): `materials`, `products` and `product_components` are real (S-04; demo products from `DemoProductsSeeder`).
Earlier status (2026-10-08): `materials` is real. `products`, `product_components`, `sales`, `stock_movements` and the `photo_path` columns are
**designed here and served from preview fixtures** (`App\Mock`, [ADR-0006](adr/0006-ui-first-preview-data.md)) until their Phase 3 stories
(S-04, S-14-BE, S-16-BE, S-15-BE) create them.

### `workshops` and `workshop_id` (S-44, [ADR-0013](adr/0013-one-workshop-per-account.md))
| Table / column | Type | Rules |
|---|---|---|
| `workshops` | id, timestamps (S-46 adds `name` string(100)) | the business account; created by registration (`CreateWorkshop`) |
| `users.workshop_id` | FK → workshops, NOT NULL | `restrictOnDelete`; one workshop per account, many accounts per workshop |
| `workshop_id` on `materials`, `products`, `product_components`, `stock_movements`, `sales` (S-45: `units`, `material_categories`, `product_categories`; S-48: `orders`, `order_lines`) | FK → workshops, NOT NULL | `restrictOnDelete`; never mass-assignable; stamped from the current workshop, children take their parent's |

Every query on these tables is limited to the current workshop by the `BelongsToWorkshop` global scope (route-model binding included, so
another workshop's record is a 404). PostgreSQL also has `unique(workshop_id, id)` on `materials`, `products` and `orders` and composite foreign
keys `product_components (workshop_id, product_id | material_id)`, `sales (workshop_id, product_id)`, `stock_movements (workshop_id, material_id)`,
`order_lines (workshop_id, order_id | product_id)` → `(workshop_id, id)`, so a composition, a sale or an order line can never cross workshops (R4).

### `materials` (primary items)
| Column | Type | Rules |
|---|---|---|
| id | bigint PK | |
| workshop_id | FK → workshops | see above |
| sku | string(64) | required, unique per workshop among non-deleted rows |
| name | string(150) | required |
| category_id | FK → material_categories | `restrictOnDelete`; forms and filters use the category **code** (S-21, ADR-0008) |
| unit_id | FK → units | `restrictOnDelete`; forms use the unit **code**; can't change while a BOM uses the material |
| unit_cost | decimal(12,4) | ≥ 0, cost per 1 `unit` |
| quantity_on_hand | decimal(14,4) | ≥ 0, in `unit` |
| reorder_level | decimal(14,4) nullable | low-stock threshold |
| supplier_name | string(150) nullable | becomes a `suppliers` table in phase 2 |
| supplier_reference | string(64) nullable | supplier's article code |
| color | string(64) nullable | |
| composition | string(255) nullable | e.g. "98% cotton, 2% elastane" |
| notes | text nullable | |
| photo_path | string(255) nullable | S-15-BE: public-disk path of the one photo (JPG/PNG/WebP, ≤ 4 MB); `photo_url` derived |
| timestamps, deleted_at | | soft deletes |

Indexes: `materials_sku_unique` on `(workshop_id, sku)` (partial unique `WHERE deleted_at IS NULL`, on PostgreSQL and SQLite), `index(category_id)`,
`index(unit_id)`, `index(name)`, `materials_restock_idx` on `(workshop_id, name, id)` (partial, the "needs restock" predicate).

### Reference tables (S-21, [ADR-0008](adr/0008-reference-data-in-database.md))
| Table | Columns |
|---|---|
| `units` | id, `code` string(16) unique (immutable), `name` string(64), `dimension` (`UnitDimension`), `factor_to_base` decimal(24,12) nullable, `is_system` bool, `position`, `archived_at`, timestamps |
| `material_categories` / `product_categories` | id, `code` string(32) unique (immutable), `name` string(64), `position`, `archived_at`, timestamps |

Defaults are inserted by the migration (frozen snapshot, `insertOrIgnore` by code). Writes go through `App\Actions\Reference\*`, which bump the
`reference` once-prop version (shared with signed-in users; [ADR-0009](adr/0009-spa-data-loading-on-inertia.md)).

### `sizes`, `product_sizes` and `product_category_sizes` (INV-18, [ADR-0028](adr/0028-sizes-chosen-per-product.md))

| Table                    | Columns and rules                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `sizes`                  | id, `workshop_id` FK `cascadeOnDelete`, `label` string(16), `position`, `is_one_size` bool, timestamps        |
| `product_sizes`          | id, `workshop_id`, `product_id` FK `cascadeOnDelete`, `size_id` FK `restrictOnDelete`; unique (product, size) |
| `product_category_sizes` | id, `workshop_id`, `product_category_id` FK `cascadeOnDelete`, `size_id` FK `restrictOnDelete`                |

Keys: `sizes` unique per workshop on `lower(label)` and one `is_one_size` row per workshop (partial unique); `product_category_sizes`
unique per workshop, category and size. Each workshop has its own sizes (19 to start: XS … XXXL, 36 … 46, One size, at positions 10 … 190;
`CreateDefaultSizes` at sign-up), listed by position, then id (`Size::ordered()`). "One size" is the flag, never the name. A product has
its own sizes (`product_sizes`, at least one; the flagged one only alone), read through the one reader
`App\Services\Products\ProductSizes` (once per request, in batch, `fresh()` under the product's row lock for writers). A category only
**suggests** sizes, per workshop (`product_category_sizes`; no row = the workshop's One size), which Add product pre-selects;
`CreateProduct` without sizes takes the suggestion. Changing a category changes no product's sizes. PostgreSQL only: composite keys
(`workshop_id`, `size_id`) → `sizes (workshop_id, id)` on every table that names a size. The migration `2026_11_08_100000` gave every
product exactly its category's former list; the installation-wide `size_lists` and `product_categories.size_list_id` are gone (ADR-0015 is
superseded). Sizes reach `App\Domain\Costing` only as ids of the variants of `VariantCosting` (INV-16). A size with a quantity cell
on a By colour and size line is locked on its product: the fifth reason of `ProductSizeLock`, "has material quantities" (INV-16).

### `colours` and `product_colours` (INV-1, [ADR-0018](adr/0018-colours-per-workshop.md))

| Table             | Columns and rules                                                                                                                                                                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colours`         | id, `workshop_id` FK `restrictOnDelete`, `code` string(4) (immutable, `^[A-Z0-9]{2,4}$`), `name` string(32), `swatch` string(7) (`#RRGGBB`), `position`, timestamps; unique (`workshop_id`, `code`) and (`workshop_id`, `lower(name)`); no `archived_at` |
| `product_colours` | id, `workshop_id` FK, `product_id` FK `cascadeOnDelete` (hard delete only), `colour_id` FK `restrictOnDelete` (indexed); unique (`product_id`, `colour_id`)                                                                                              |

Workshop data (`BelongsToWorkshop`, listed in the workshop arch test). PostgreSQL adds the CHECKs on code and swatch, `unique(workshop_id,
id)` on `colours` and composite keys from `product_colours` to products and colours, so a product can't take another workshop's colour.
The migration writes the 20 defaults into every workshop of the day and gives every product its workshop's first colour (White);
`App\Actions\Colours\CreateDefaultColours` does it for each new workshop. A colour is never removed and its code never changes (the
model refuses). A product's colours are read in list order (position, name, id); every product saved through its form has at least one.
Colours never reach `App\Domain\Costing`.

### `products` (final items)
| Column | Type | Rules |
|---|---|---|
| id | bigint PK | |
| workshop_id | FK → workshops | see above |
| sku | string(64) | required, unique per workshop among non-deleted rows (`products_sku_unique` on `(workshop_id, sku)`) |
| name | string(150) | required |
| category_id | FK → product_categories | `restrictOnDelete`; forms and filters use the category **code** |
| status | string(16) | `ProductStatus` enum: draft, active, archived (default active) |
| description | text nullable | |
| labor_cost | decimal(12,4) | ≥ 0, cost per unit, default 0 (cut-make-trim) |
| overhead_cost | decimal(12,4) | ≥ 0, cost per unit, default 0 |
| selling_price | decimal(12,4) nullable | ≥ 0; pre-fills "Record a sale"; margin = selling_price − unit_cost (server-side) |
| photo_path | string(255) nullable | as on materials |
| timestamps, deleted_at | | soft deletes |

### `product_components` (BOM lines)
| Column | Type | Rules |
|---|---|---|
| id | bigint PK | |
| workshop_id | FK → workshops | the product's workshop (composite FK to products and materials on PostgreSQL) |
| product_id | FK → products | `cascadeOnDelete` |
| material_id | FK → materials | `restrictOnDelete` |
| quantity_mode | string, default `same` | `same` · `by_variant` (`ComponentQuantityMode`, INV-16) |
| quantity | decimal(14,4) nullable | > 0, **per 1 unit of product**, in the material's unit; null exactly when `by_variant` (PostgreSQL CHECK) |
| waste_percent | decimal(5,2) | 0 ≤ x < 100, default 0 (cutting loss, shrinkage…) |
| notes | string(100) nullable | placement, e.g. "body", "lining", "outsole" |
| position | unsignedSmallInteger | display order |
| timestamps | | |

Constraint: `unique(product_id, material_id)`. One line per material per product. The calculator still
aggregates by material defensively.

### `product_component_quantities` (INV-16, [ADR-0027](adr/0027-material-use-per-colour-and-size.md))

| Column                              | Type                        | Rules                                                                     |
| ----------------------------------- | --------------------------- | ------------------------------------------------------------------------- |
| workshop_id                         | FK → workshops              | the line's workshop (composite keys on PostgreSQL)                        |
| product_component_id                | FK → product_components     | `cascadeOnDelete`; (`product_component_id`, `product_id`) → its line      |
| product_id, colour_id, size_id      | FKs                         | colour and size `restrictOnDelete`; product keys below are NO ACTION      |
| quantity                            | decimal(14,4)               | > 0 and ≤ 1,000,000 (PostgreSQL CHECK); a missing cell = not used         |
| timestamps                          |                             |                                                                           |

Keys: unique (`product_component_id`, `colour_id`, `size_id`); index (`product_id`, `size_id`) for the size lock. PostgreSQL only:
(`product_id`, `colour_id`) → `product_colours` and (`product_id`, `size_id`) → `product_sizes`, both NO ACTION so a product's own
cascade removes links and cells in one statement while a colour or size detached with cells is refused. `SyncProductColours` deletes
a colour's cells before it detaches it; a size with cells is locked. At most 2,000 cells per product (the save checks it). Read as plain
rows by `ProductCostingService` for the products that have a `by_variant` line only, so products that don't vary cost no extra query.

**Variant costing.** `ProductCostingService` builds, per product with a `by_variant` line, the variants (its colours in list order ×
its own sizes) and the `VariantLine`s, and asks `App\Domain\Costing\VariantCosting` for every figure: per variant cost and capacity, per
colour guaranteed / best and the binding size, per product guaranteed (`max_producible`, binding variant and bottleneck), best and
where it is reached, unit / material cost and margin ranges, and per material its need and units covered, lowest and highest.
`VariantCosting` works out each line's exact figures once per (line, quantity) and combines them per variant with the calculator's
rules (rounded once, floored, same tie-break); `CostingCalculator::calculate()` runs unchanged for products that don't vary and for
the binding variant. `ProductCosting::cantProduce()` reads best = 0 (dashboard, products list filter).

### `material_colours` (INV-21, [ADR-0029](adr/0029-material-stock-per-colour.md))

| Column           | Type           | Rules                                                                          |
| ---------------- | -------------- | ------------------------------------------------------------------------------ |
| workshop_id      | FK → workshops | the material's workshop (composite keys to `materials` and `colours` on PG)    |
| material_id      | FK → materials | `cascadeOnDelete`                                                              |
| colour_id        | FK → colours   | `restrictOnDelete` (colours are never removed)                                 |
| quantity_on_hand | decimal(14,4)  | ≥ 0 (PostgreSQL CHECK)                                                         |
| unit_cost        | decimal(12,4)  | nullable, ≥ 0 (PostgreSQL CHECK); set exactly when the cost is per colour      |
| timestamps       |                |                                                                                |

Keys: unique (`material_id`, `colour_id`). `materials` gains `stock_mode` (`single` · `per_colour`) and `cost_mode` (`same` ·
`per_colour`; PostgreSQL CHECK: `same` with `single`). A per-colour material keeps its **total** in `materials.quantity_on_hand` and the
same or lowest colour cost in `materials.unit_cost`, written only by `App\Actions\Materials\MaterialStockWriter` under the material's
row lock, so the list, sort, dashboard and options keep reading one column. `stock_movements` gains `colour_id` (nullable, restrict)
and `entry_group` (uuid, one receipt or switch); `production_cut_materials` gains `colour_id` (unique cut + material + colour, plus a
partial unique on cut + material where the colour is null). `StockLedgerVerifier` checks the no-colour entries, each colour's entries
and all entries against the stored figures. Costing reads a variant's material stock and cost **of its own colour**; a product that
uses a per-colour material is costed per variant even with only `same` lines.

### `sales` (S-14-BE)
| Column | Type | Rules |
|---|---|---|
| id | bigint PK | |
| workshop_id | FK → workshops | the product's workshop |
| product_id | FK → products | `restrictOnDelete`; only `active` products of the same workshop can be sold |
| quantity | unsigned integer | whole units, 1 … 1 000 000 |
| unit_price | decimal(12,4) | ≥ 0; pre-filled from `products.selling_price`, editable |
| sold_on | date | ≤ today |
| note | string(255) nullable | channel, customer or order number |
| user_id | FK → users nullable | who recorded it (`nullOnDelete`) |
| timestamps | | |

Indexes: `index(workshop_id, sold_on, id)`, `index(product_id, sold_on)`. `total = quantity × unit_price` is computed, never stored. Recording a sale never changes stock.

### `orders` (S-48)

| Column                 | Type                  | Rules                                                                     |
| ---------------------- | --------------------- | ------------------------------------------------------------------------- |
| id                     | bigint PK             |                                                                           |
| workshop_id            | FK → workshops        | see above                                                                 |
| client_id              | FK → clients nullable | INV-4: the client; null only for an order put away by INV-4's migration   |
| client                 | string(100)           | required; since INV-4 the client's name, copied by the Actions            |
| ordered_on             | date                  | ≤ today                                                                   |
| note                   | string(1000) nullable | delivery date, packing, anything the client asked for                     |
| user_id                | FK → users nullable   | who recorded it (`nullOnDelete`), not shown yet                           |
| timestamps, deleted_at |                       | soft deletes: a deleted order is hidden everywhere, its lines stay (S-53) |

Index: `index(workshop_id, ordered_on, id)` (the list: newest order date first, then the order recorded last).

### `clients` (INV-4, [ADR-0021](adr/0021-clients-are-found-by-their-phone.md))

| Column       | Type                | Rules                                                                                         |
| ------------ | ------------------- | --------------------------------------------------------------------------------------------- |
| id           | bigint PK           |                                                                                               |
| workshop_id  | FK → workshops      | see above                                                                                     |
| name         | string(100)         | required; two clients may share a name                                                        |
| phone        | string(32)          | the display form ("22 345 678"), set with `phone_key` by `PhoneNumber::parse()`               |
| phone_key    | string(16)          | digits with the country code ("21622345678"); unique (`workshop_id`, `phone_key`)             |
| city         | string(60)          | required                                                                                      |
| source       | string(16) nullable | `ClientSource`: instagram, facebook, tiktok, whatsapp, website, walk_in, word_of_mouth, other |
| source_other | string(40) nullable | only with `other`                                                                             |
| user_id      | FK → users nullable | who added her (`nullOnDelete`)                                                                |
| timestamps   |                     | no soft deletes: a client is never edited or removed                                          |

Index `(workshop_id, name, id)` (the A → Z list). PostgreSQL only: `unique(workshop_id, id)`. `orders.client_id` → clients
(`restrictOnDelete`), nullable only for the orders INV-4's migration put away (soft-deleted); PostgreSQL adds the composite key
(`workshop_id`, `client_id`) → clients and the CHECK `client_id IS NOT NULL OR deleted_at IS NOT NULL`. `orders.client` keeps the
client's name, copied by the Actions (a client is never renamed).

### `order_lines` (S-48)

| Column                             | Type                        | Rules                                                                     |
| ---------------------------------- | --------------------------- | ------------------------------------------------------------------------- |
| id                                 | bigint PK                   |                                                                           |
| workshop_id                        | FK → workshops              | the order's workshop (composite FK to orders and products on PostgreSQL)  |
| order_id                           | FK → orders                 | `cascadeOnDelete`                                                         |
| product_id                         | FK → products               | `restrictOnDelete`; new lines take only `active` products of the workshop |
| quantity                           | unsigned integer            | whole units, 1 … 1 000 000 (CHECK on PostgreSQL)                          |
| position                           | unsignedSmallInteger        | the order entered                                                         |
| delivered, cancelled               | unsigned integer, default 0 | INV-14 (ADR-0026): To deliver = quantity − the two, never stored          |
| by_size                            | boolean, default false      | the line counts by size (INV-18, ADR-0028; was `size_list_id`, S-60)      |
| timestamps                         |                             |                                                                           |

Constraints: `unique(order_id, product_id)` (one line per product per order, at most 50 lines), `index(product_id)`. PostgreSQL only:
CHECKs that the two counts are ≥ 0 and add up to at most `quantity`, and `unique(workshop_id, id)` (the cut tables' composite keys).
Saving an order again matches lines **by product** (`SyncOrderLines`); a line with delivered or cancelled units keeps its product and at
least those units (re-checked under the order row lock). A line keeps its product when that product is later archived, set back to draft
or deleted. Since INV-14 (ADR-0026) orders never touch `materials` or `stock_movements`: `ChangeOrderUnits` changes the counts (Mark
delivered takes units off `product_size_stocks`, its move back puts them on it, Cancel units touches no stock). Orders never touch `sales`.

### `product_size_stocks` (S-56, [ADR-0017](adr/0017-finished-stock-per-size.md); per colour since INV-2, [ADR-0019](adr/0019-finished-stock-per-colour-and-size.md))

| Column      | Type             | Rules                                                                                                                             |
| ----------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| id          | bigint PK        |                                                                                                                                   |
| workshop_id | FK → workshops   | the product's workshop (composite FK to `products` on PostgreSQL)                                                                 |
| product_id  | FK → products    | `cascadeOnDelete` (fires only on a hard delete: products are soft-deleted)                                                        |
| colour_id   | FK → colours     | `restrictOnDelete`, indexed; a colour of the product (composite FK (`product_id`, `colour_id`) → `product_colours` on PostgreSQL) |
| size_id     | FK → sizes       | `restrictOnDelete`, indexed; a size of the product (INV-18)                                                                       |
| units       | unsigned integer | finished units on the shelf in this colour and size, at least 1 (CHECK `units >= 1` on PostgreSQL)                                |
| timestamps  |                  |                                                                                                                                   |

Constraints: `unique(product_id, colour_id, size_id)`. A row exists only while its variant (colour and size) holds at least one unit, so
"nothing in stock" is no rows, and the category lock and the colour lock (`ProductColourLock`) are one read each. No upper bound in
the database: 1,000,000 per variant is the input rule of "Update stock".
`App\Services\Products\FinishedStock` is the only reader (every colour of the product × every size of the list, in order, 0 included,
with the per-colour, per-size and grand totals); the product
page gets it as `finished_stock`, a deferred prop in its own group `stock`, rescued. Whole units only: it never reaches
`App\Domain\Costing`, the products list, sales or the dashboard. Every writer takes the product's row lock first: Update stock and Delete product (one product), Record and Undo restock (INV-3, several products, in id order).

### `product_restocks` and `product_restock_lines` (INV-3, [ADR-0022](adr/0022-restocks-of-finished-products.md))

| Table / column                               | Type                              | Rules                                                                                                      |
| -------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `product_restocks`                           | id, timestamps                    | one restock; never edited or deleted; `created_at` is when it was recorded                                 |
| `product_restocks.workshop_id`               | FK → workshops                    | `restrictOnDelete`; index (`workshop_id`, `restocked_on`, `id`) for newest first                           |
| `product_restocks.restocked_on`              | date                              | not after today                                                                                            |
| `product_restocks.reference`, `note`         | string(64), string(255), null     |                                                                                                            |
| `product_restocks.units`                     | unsigned integer                  | its total, written once (CHECK ≥ 1 on PostgreSQL)                                                          |
| `product_restocks.user_id`                   | FK → users nullable               | who recorded it (`nullOnDelete`)                                                                           |
| `product_restocks.undone_at`, `undone_by`    | timestamp, FK → users, null       | set by Undo (`undone_by` `nullOnDelete`)                                                                   |
| `product_restocks.production_batch_move_id`  | FK → production_batch_moves, null | the Stock move Put in stock wrote it from (INV-40); null for a manual restock; `restrictOnDelete`, indexed |
| `product_restock_lines`                      | id, timestamps                    | one product, colour and size that got units; unique (restock, product, colour, size)                       |
| `product_restock_lines.product_restock_id`   | FK → product_restocks             | `cascadeOnDelete` (nothing deletes a restock)                                                              |
| `product_restock_lines.product_id`           | FK → products                     | `restrictOnDelete` (products are soft-deleted); index (`product_id`, restock)                              |
| `product_restock_lines.colour_id`, `size_id` | FK → colours, sizes               | `restrictOnDelete`, indexed                                                                                |
| `product_restock_lines.position`             | unsigned small integer            | the product's place on the restock, from 1                                                                 |
| `product_restock_lines.units`                | unsigned integer                  | 1 … 1,000,000 (CHECK on PostgreSQL)                                                                        |

`product_restocks.production_batch_move_id` names the `Stock` move Put in stock wrote the restock from (INV-40, ADR-0022 decision 8); a manual
restock leaves it null, so the live board's daily **Put in stock today** counts production only and drops an undone restock. The FK is
`restrictOnDelete` and indexed.

PostgreSQL only: `unique(workshop_id, id)` on restocks and composite keys (`workshop_id`, `product_restock_id`) → product_restocks
and (`workshop_id`, `product_id`) → products. The shelf count stays in `product_size_stocks`; these tables are the record.

### `barcodes` and `barcode_names` (INV-8, [ADR-0020](adr/0020-barcodes-follow-the-name.md))

| Table / column                   | Type                       | Rules                                                                                     |
| -------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| `barcodes`                       | id, timestamps             | one row per number; nothing in the app deletes one                                        |
| `barcodes.workshop_id`           | FK → workshops             | `restrictOnDelete`; `unique(workshop_id, number)`                                         |
| `barcodes.number`                | string(13)                 | an EAN-13 in-store number ("2" + 11-digit serial + check digit), never changed            |
| `barcodes.colour_id`, `size_id`  | FK → colours, sizes        | `restrictOnDelete`; the one colour and size the number stands for                         |
| `barcodes.created_by`            | FK → users nullable        | `nullOnDelete`                                                                            |
| `barcode_names`                  | id, timestamps             | what a number stands for: one row per name; a rename adds a row, the old one stays        |
| `barcode_names.barcode_id`       | FK → barcodes              | `restrictOnDelete`; PostgreSQL: composite FK (`workshop_id`, `barcode_id`, `colour_id`, `size_id`) |
| `barcode_names.name_key`         | string(150)                | `NameKey::of()` of a product name; `unique(workshop_id, name_key, colour_id, size_id)`    |
| `products.name_key`              | string(150), NOT NULL      | set by a mutator whenever `name` is set; `index(workshop_id, name_key)`                   |
| `workshops.last_barcode_serial`  | unsigned bigint, default 0 | the last in-store serial given; read and saved under the workshop's row lock (Generate)   |

A product owns no barcode: `ProductBarcodes::of()` looks up its `name_key`, colours and size list in `barcode_names`, so a deleted
product's barcodes, and those of a colour taken off, come back on any product of that name with that colour and size. Every barcode
writer (`GenerateBarcodes`, the rename in `UpdateProduct`) takes the product's row lock, then the workshop's. The product page gets
them as `barcodes`, deferred in the group `stock` with `finished_stock`, rescued.

### `order_line_sizes` (S-60, [ADR-0016](adr/0016-order-lines-count-by-size.md); per colour since INV-13, [ADR-0025](adr/0025-order-lines-per-colour-and-size.md))

| Column                             | Type                        | Rules                                                                          |
| ---------------------------------- | --------------------------- | ------------------------------------------------------------------------------ |
| id                                 | bigint PK                   |                                                                                |
| workshop_id                        | FK → workshops              | the line's workshop (composite FK to `order_lines` on PostgreSQL)              |
| order_line_id                      | FK → order_lines            | `cascadeOnDelete`                                                              |
| colour_id                          | FK → colours                | `restrictOnDelete`, indexed, NOT NULL; INV-13: the colour ordered              |
| size_id                            | FK → sizes                  | `restrictOnDelete`, indexed; a size of the product                             |
| quantity                           | unsigned integer            | units ordered in this size, 1 … 1 000 000 (CHECK on PostgreSQL)                |
| delivered, cancelled               | unsigned integer, default 0 | INV-14: counts per colour and size; To deliver derived (`HasDeliveryCounts`)   |
| timestamps                         |                             |                                                                                |

Constraints: `unique(order_line_id, colour_id, size_id)` (INV-13; rows recorded before took their product's first colour). PostgreSQL only: CHECKs that the counts are ≥ 0 and add up to at most `quantity`. Only
colours and sizes ordered have a row; they are read by colour (list order), then size. The line's `quantity` and its two counts are the **sums of its rows**, written only by
`SyncOrderLines` and `ChangeOrderUnits`, in the same transaction, under the order row lock (lock order: order row → the products of the
lines → the line → its rows → the product's shelf rows). The Orders list, its filter and totals and the statuses read the line. Lines recorded before S-60 got the `one_size` list and one size row
holding their quantity and counts. How a line counts (`OrderLineSizeMode`: `by_size`, `one_size`, `before_sizes`) is decided by
`App\Services\Orders\OrderLineSizing` alone.

### `order_line_cuts` and `order_line_cut_materials` (S-53, [ADR-0014](adr/0014-cutting-takes-materials-out-of-stock.md))

| Table · column                               | Type                 | Rules                                                                                                    |
| -------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| `order_line_cuts`.workshop_id                | FK → workshops       | from the line; composite FK to the line on PostgreSQL                                                    |
| `order_line_cuts`.order_line_id              | FK → order_lines     | `cascadeOnDelete` (only a line with nothing started can be removed)                                      |
| `order_line_cuts`.units, units_returned      | unsigned integer     | one "Start cutting"; units moved back so far (CHECK `units ≥ 1`, `units_returned ≤ units` on PostgreSQL) |
| `order_line_cuts`.user_id                    | FK → users nullable  | `nullOnDelete`                                                                                           |
| `order_line_cut_materials`.order_line_cut_id | FK → order_line_cuts | `cascadeOnDelete`; `unique(order_line_cut_id, material_id)`                                              |
| `order_line_cut_materials`.material_id       | FK → materials       | `restrictOnDelete` (materials are only soft-deleted)                                                     |
| `order_line_cut_materials`.unit_id           | FK → units nullable  | the material's unit at the cut (`nullOnDelete`); a changed unit returns nothing                          |
| `order_line_cut_materials`.quantity_per_unit | decimal(20,8)        | the exact need per unit, waste included (F-41 `perUnitExact`)                                            |
| `order_line_cut_materials`.quantity_taken    | decimal(14,4)        | `round4(per unit × units)`, HalfUp                                                                       |

Index `(order_line_id, id)`. A return walks the line's open cuts newest first and gives back `round4(per unit × r) − round4(per unit ×
(r − k))` per material, so a cut returned in pieces gives back exactly what it took. Lock order for every writer: order row → line →
cuts → materials in ascending id.

### Production: `production_phases`, `production_cuts`, `production_batches` (INV-5, [ADR-0023](adr/0023-production-batches-for-the-shelf.md))

| Table · column                                   | Type                           | Rules                                                                                    |
| ------------------------------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------- |
| `production_phases`.name, position               | string(24), unsigned tinyint   | unique (workshop, `lower(name)`); positions 1…n, at most 6 (CHECK on PostgreSQL)         |
| `production_cuts`.product_id, units              | FK → products, unsigned int    | one Start batch; `units_returned` ≤ units; `user_id` `nullOnDelete`                      |
| `production_cut_materials`                       | as `order_line_cut_materials`  | per cut and material: unit at the cut, `quantity_per_unit` (20,8, null when the cut has variant rows), `quantity_taken` (14,4) |
| `production_cut_variants`                        | FK → production_cuts (cascade) | INV-16: per cut, colour and size: `units`, `units_returned` (CHECK 0 ≤ returned ≤ units); unique cut + colour + size |
| `production_cut_variant_materials`               | FK → cut variants (cascade)    | INV-16: `material_id` (restrict), `quantity_per_unit` (20,8) > 0; unique variant + material |
| `production_batches`.number                      | unsigned integer               | unique (workshop, number), from `production_counters.last_batch_number`                  |
| `production_batches`.product, colour, size       | FK, `restrictOnDelete`         | one variant; products are soft-deleted                                                   |
| `production_batches`.production_cut_id           | FK → production_cuts           | the start whose materials it holds; `split_from_id` → the batch it was split from        |
| `production_batches`.units, status               | unsigned int, string(16)       | 1 … 1,000,000; `in_production` · `in_stock` · `undone` · `joined` (CHECKs on PostgreSQL) |
| `production_batches`.start_id                    | FK → production_batches        | INV-31 ([ADR-0030](adr/0030-starts-and-joining-moves.md)): the first batch of its start (itself for a batch made by Start batch); never changes |
| `production_batches`.joined_into_id              | FK → production_batches null   | INV-31: the batch its last units joined (status `joined`, no phase, its last count kept)  |
| `production_batches`.phase_id, phase_since       | FK → production_phases, date   | null = In cutting while in production, null again once it leaves Progress                |
| `production_batches`.product_restock_id          | FK → product_restocks nullable | the restock its last Put in stock wrote                                                  |
| `production_batch_moves`                         | kind, units, from/to labels    | start · forward · back · stock · undo, with the phase names as text                      |
| `production_batches`.ticket_code                 | string(32)                     | unique, random, in the work ticket's QR (INV-15, [ADR-0024](adr/0024-work-tickets-and-scanning.md)); never sent to a page |
| `production_batch_moves`.scanned                 | boolean                        | the move was made from the Scan page ("Your scans today")                              |
| `workshop_label_settings`.ticket_size            | string(16)                     | one row per workshop, made on first save; `a4_8` (default) · `label_100x60` (INV-15)    |
| `workshop_label_settings`.unit_label_size        | string(16)                     | INV-17: `a4_24` (default) · `label_50x30` ([ADR-0031](adr/0031-per-unit-codes.md))       |
| `production_units`                               | FK → batches, start (restrict) | INV-17: one coded unit; `number` unique per start, `code` string(24) unique, never sent to a page; status `in_production` · `in_stock`, the restock that took it |
| `production_batches`.last_unit_number            | unsigned integer               | INV-17: on a start's first batch, the last unit number given (never reused)              |
| `production_batch_moves`.production_unit_id      | FK → production_units null     | INV-17: the unit a unit scan moved                                                       |

PostgreSQL only: `unique(workshop_id, id)` on phases, cuts and batches, and composite keys on (`workshop_id`, …) for every parent.
`production_counters` holds one row per workshop (made on first use): the batch counter and the production lock. Every production
writer locks it first, then batch → cut, product → materials in ascending id, or the phases.
Since INV-16 every Start batch writes one `production_cut_variants` row per colour and size with its per-unit amounts per material
(`CuttingCalculator::takeVariants()`: the exact total is checked against stock, rounded once per material). Undo batch reads a cut's
variant rows as groups (`giveBackFromGroup()`: `held = round4(Σ r_u × per_unit)`, the batch's group losing k); a cut made before INV-16
has none and is read as one group, which returns exactly what it always did. No old row is rewritten.
Since INV-31 ([ADR-0030](adr/0030-starts-and-joining-moves.md)) a start never has two batches in one step: `MoveBatch` (window moves
and ticket scans) asks `JoinTarget` for the in-production batch of the same start in the step moved to (lowest number) and adds the
units to it; a batch emptied that way becomes `joined`. Only without a target does a move split as before. `StartLines` writes the
Progress start line from one grouped query per page (units per step, the Stock entries, the Start entry).
Since INV-17 ([ADR-0031](adr/0031-per-unit-codes.md)) units can carry codes (rows only when asked). Every writer that moves units
(`MoveBatch`, `PutBatchInStock`, `ScanUnit`) carries the coded units with them, lowest numbers first, so a batch never holds more coded
units than units; a unit label links to `/scan/u/<code>`.

### `stock_movements` (S-16-BE, material history)
| Column | Type | Rules |
|---|---|---|
| id | bigint PK | |
| workshop_id | FK → workshops | the material's workshop |
| material_id | FK → materials | `cascadeOnDelete` |
| type | string(16) | `StockMovementType`: created, restock, correction, price_change, cutting, cutting_return ("Back from cutting") |
| occurred_on | date | receipt / count date |
| quantity | decimal(14,4) nullable | created: opening stock · restock: quantity received |
| quantity_before, quantity_after | decimal(14,4) nullable | correction: before / after · others: after |
| unit_price | decimal(12,4) nullable | created: opening cost · restock: price paid |
| unit_cost_before, unit_cost_after | decimal(12,4) nullable | price_change |
| reference | string(64) nullable | PO or delivery note |
| note | string(255) nullable | correction reason |
| user_id | FK → users nullable | who did it |
| order_id, product_id | FK nullable, `restrictOnDelete` | cutting / cutting_return: the order and product (both only soft-deleted) |
| units | unsigned integer nullable | cutting / cutting_return: the units of the order line |
| sizes | json nullable | cutting / cutting_return of a line counted by size: `[{size_id, label, units}]` of the move, in size order (S-61, ADR-0016) |
| timestamps | | |

Index: `index(material_id, occurred_on, id)`. `cutting` counts as −quantity and `cutting_return` as +quantity in `invory:stock:verify`. A restock updates `materials.quantity_on_hand` and (by default) `materials.unit_cost` = latest price
paid inside one transaction, and writes a `restock` + (if the cost changed) a `price_change` row. The ledger is append-only.

### Business rules (the costing engine)
All formulas, rounding rules, edge cases and a worked example live in the skill
[`.claude/skills/invory-costing-domain/SKILL.md`](../.claude/skills/invory-costing-domain/SKILL.md), which is the single source of truth. Summary:

- `effective_qty = quantity × (1 + waste_percent / 100)`
- `line_cost = effective_qty × material.unit_cost`
- `unit_cost = Σ line_cost + labor_cost + overhead_cost`
- `max_producible = min over materials ⌊ quantity_on_hand / effective_qty ⌋`. `null` if the BOM is empty.
- `bottleneck` = the material that gives the minimum.
- `next_limit` = capacity and bottleneck of the BOM without the current bottleneck (material page suggestion).
- `margin = selling_price − unit_cost`, `margin % = margin ÷ selling_price × 100`.
- Sales: `total = quantity × unit_price`; period totals, average sale and top 5 (by units or revenue) via `SalesCalculator`.
- All arithmetic uses `Brick\Math\BigDecimal` on decimal **strings**, never floats ([ADR-0002](adr/0002-money-and-quantity-precision.md)).

### Deletion rules
- A **material used in any non-deleted product's BOM cannot be deleted**: `DeleteMaterial` throws
  `MaterialInUseException`, and the controller turns it into a flash error listing the products.
- Deleting a product soft-deletes it. Its BOM lines stay, for history and restore. Its order lines stay too and show its name without a link.
  Its finished stock (`product_size_stocks`) is deleted with it, under the product's row lock (S-56, ADR-0017). Its barcodes stay under its
  name (INV-8, ADR-0020).
- Deleting an order soft-deletes it (`DeleteOrder`); its lines and cuts stay with it. It is **refused** while any unit is in cutting or
  ready to ship (checked under the order row lock), so no material taken out of stock is lost by deleting (S-49, ADR-0014).

## 5. Backend structure

```
app/
├── Actions/
│   ├── Fortify/                         # starter kit
│   ├── Materials/  CreateMaterial · UpdateMaterial · DeleteMaterial
│   ├── Orders/     RecordOrder · UpdateOrder · SyncOrderLines · DeleteOrder   (S-48, S-49)
│   │               ChangeOrderUnits   (INV-14: Mark delivered, its move back, Cancel units)
│   ├── Products/   CreateProduct · UpdateProduct · DeleteProduct · SyncProductComponents
│   └── Workshops/  CreateWorkshop   (registration; S-45 adds the standard units and categories)
├── Domain/
│   ├── Costing/    BomLine · LineCost · CostBreakdown · ProductionCapacity · MaterialRequirement (F-41) · CostingCalculator
│   └── Stock/      CuttingCalculator (take, giveBack) · CutPlan · MaterialTake · CutBatch · CutBatchMaterial · ReturnPlan · MaterialReturn · BatchReturn   (S-53)
├── Enums/          ProductStatus · StockStatus · StockMovementType · SalesPeriod · UnitDimension · OrderStage · OrderProgress · OrderLineMove   (each has label() + options())
├── Exceptions/     MaterialInUseException · OrderDeleteRefusedException
├── Http/
│   ├── Controllers/  DashboardController · MaterialController · ProductController · SaleController · OrderController
│   ├── Requests/     Materials/{Store,Update}MaterialRequest · Products/{Store,Update}ProductRequest · Orders/{Index,Store,Update}OrderRequest
│   └── Resources/    MaterialResource · ProductListResource · ProductResource · ProductComponentResource · CostBreakdownResource ·
│                     OrderResource · OrderLineResource · OrderProductResource
├── Models/         Material · Product · ProductComponent · Sale · StockMovement · Order · OrderLine · User · Workshop · Concerns/BelongsToWorkshop · Scopes/WorkshopScope
├── Policies/       MaterialPolicy · ProductPolicy · SalePolicy · OrderPolicy   (any member of the record's workshop; another workshop → 404, never 403)
└── Services/
    ├── Costing/    ProductCostingService                   (Eloquent → BomLine adapter; calls the calculator)
    ├── Orders/     OrderBook                               (orders list and search, product options for the order form)
    │               OrderMessages · MoveResult · CuttingPreview   (every order toast and refusal text; the move window's materials table)
    └── Workshops/  CurrentWorkshop                         (the current workshop: explicit, else the signed-in user's)
app/Validation/WorkshopRule  exists / unique limited to the current workshop
config/invory.php   currency (APP_CURRENCY, default TND), pagination size, decimal scales
database/
├── factories/      MaterialFactory · ProductFactory · ProductComponentFactory
├── migrations/
└── seeders/        DemoCatalogSeeder (realistic fashion data: denim jacket, t-shirt, sneaker, leather tote)
tests/
├── Unit/Domain/Costing/            pure calculator tests (no DB)
├── Feature/Materials/ · Feature/Products/ · Feature/Dashboard/
└── Arch/ArchTest.php               layer rules + Pest presets (php, security, laravel)
```

### Public TV routes (no auth, named)

Both routes are guest routes: `throttle:60,1`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`. The token is the capability; it is
resolved by its SHA-256 only. An unknown, revoked, rotated or deleted-workshop token gets the dead page (200) or a 404 with no board data; the
public answer is an allow-list (no workshop name, hand-set order status, delivery city/address, source, phone, price, note or ids). One
`tv_links` row per workshop (INV-27; active = `revoked_at` null), created, rotated and switched off from Progress, with the look stored on it;
the board renders that look and writes nothing.

| Method | URI                | Name    | Controller@action          | Answer                                                                                               |
| ------ | ------------------ | ------- | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| GET    | `/tv/{token}`      | tv.show | TvBoardController@show     | `tv/board`: the bare **Live production** shell, or the same dead notice for an unknown/revoked token |
| GET    | `/tv/{token}/data` | tv.data | TvBoardController@__invoke | the `TvBoardData` JSON: the whole board; 404 with no board data when dead                            |

### Routes (all under `auth` + `verified`, named, resourceful)

| Method | URI | Name | Controller@action | Inertia page |
|---|---|---|---|---|
| GET | /dashboard | dashboard | DashboardController | `dashboard` |
| GET | /materials | materials.index | MaterialController@index | `materials/index` |
| GET | /materials/create | materials.create | @create | `materials/create` |
| POST | /materials | materials.store | @store | redirect → index |
| GET | /materials/{material} | materials.show | @show | `materials/show` (details + "used in") |
| GET | /materials/{material}/edit | materials.edit | @edit | `materials/edit` |
| PUT | /materials/{material} | materials.update | @update | redirect → show |
| DELETE | /materials/{material} | materials.destroy | @destroy | redirect → index |
| GET | /products | products.index | ProductController@index | `products/index` (cost + capacity per product) |
| GET | /products/create | products.create | @create | `products/create` |
| POST | /products | products.store | @store | redirect → show |
| GET | /products/{product} | products.show | @show | `products/show` (composition + cost breakdown + capacity) |
| GET | /products/{product}/edit | products.edit | @edit | `products/edit` |
| PUT | /products/{product} | products.update | @update | redirect → show |
| DELETE | /products/{product} | products.destroy | @destroy | redirect → index |
| PUT | /products/{product}/stock | products.stock.update | ProductStockController@update | redirect → show ("Stock updated."); S-56: `sizes` by size id, every size of the list; the window reloads only `finished_stock` |
| POST | /products/{product}/barcodes | products.barcodes.store | ProductBarcodeController@store | redirect → show `?tab=barcodes` with the server's toast; INV-8: `variants` [{colour_id, size_id}], all or nothing; the window reloads only `barcodes` |
| POST | /materials/{material}/restocks | materials.restocks.store | MaterialRestockController@store | redirect back |
| GET | /restocks | restocks.index | RestockController@index | `restocks/index` (INV-3: `search` reference, note or product name; `product`; 25 a page newest first; `restock` opens the panel, prop `restock`) |
| GET | /restocks/create | restocks.create | @create | `restocks/create` (`?product=` → `preset`, that product's line) |
| POST | /restocks | restocks.store | @store | redirect → index ("34 units restocked."); with `from_product` → that product's page ("24 units of Denim Jacket restocked." when alone); refusals on `products.{i}` and `products.{i}.units.{colour}.{size}` |
| POST | /restocks/{restock}/undo | restocks.undo | RestockUndoController@store | redirect back ("Restock undone."); a refusal is an error on `undo` |
| GET | /restocks/products/options | restocks.products.options | RestockProductController@index | JSON `RestockProductRef[]` (`search`, `limit` ≤ 50, `include`), every non-deleted product by name |
| GET | /restocks/products/{product} | restocks.products.line | RestockProductController@show | JSON `RestockLine` (sizes, "One size", finished stock) |
| GET | /restocks/barcode | restocks.barcode | RestockBarcodeController@show | JSON `RestockBarcodeLookup` (`number`; ADR-0020, ADR-0022) |
| GET | /progress/tickets | progress.tickets | ProductionTicketController@index | `progress/tickets` (INV-15: `batches[]` 1 to 50 ids; the work tickets, printed by the page) |
| GET | /scan | scan.index | ScanController@index | `scan/index` (INV-15: "Your scans today") |
| GET | /scan/t/{code} | scan.ticket | ScanController@show | `scan/index` with that ticket's confirm or refusal (the QR link; guests sign in and come back) |
| GET | /scan/lookup | scan.lookup | ScanLookupController@show | JSON `ScanLookupResult` (`q`: a number or a scanned link; ADR-0024) |
| POST | /scan/batches/{batch} | scan.batches.store | ScanBatchController@store | redirect → `scan.index` with the toast; refusals on `moved`, `phases` |
| GET/PUT | /settings/labels | settings.labels.edit / settings.labels.update | Settings\LabelSettingsController | `settings/labels` (INV-15: Ticket size; INV-9 adds the label settings) |
| GET | /sales | sales.index | SaleController@index | `sales/index` (log, totals, record / edit panel) |
| POST | /sales | sales.store | @store | redirect back |
| PUT | /sales/{sale} | sales.update | @update | redirect back |
| DELETE | /sales/{sale} | sales.destroy | @destroy | redirect back |
| GET | /orders | orders.index | OrderController@index | `orders/index` (S-48: list, search; INV-4-d: `client` filter, `client_filter` prop) |
| GET | /orders/create | orders.create | @create | `orders/create` (active products only) |
| POST | /orders | orders.store | @store | redirect → show ("Order recorded.", or "Order recorded. Ines Mrad is now one of your clients."); INV-4: `client` is the Client card, found by the phone's key or added with the order |
| GET | /clients | clients.index | ClientController@index | `clients/index` (INV-4-c: search name, city or phone digits; `source`; 25 a page A → Z) |
| POST | /clients | clients.store | @store | redirect back ("Client created."), flash `client_created` (`ClientRef`); a taken phone: error on `phone` + `phone_taken_by` |
| GET | /clients/{client} | clients.show | @show | `clients/show` (her figures and orders, `status` default `all`) |
| GET | /clients/options | clients.options | ClientOptionController@index | JSON `ClientRef[]` (`search`, `limit` ≤ 50, `include`), A → Z |
| GET | /clients/lookup | clients.lookup | ClientLookupController@show | JSON `ClientLookup` by `phone` or `name` (INV-4-b, ADR-0009 rule 5, ADR-0021) |
| GET | /orders/{order} | orders.show | @show | `orders/show` (INV-14: the header, and `tracker` deferred and rescued: counts, rows by colour and size, the shelf now) |
| GET | /orders/{order}/edit | orders.edit | @edit | `orders/edit` (also the order's own non-active or deleted products) |
| PUT | /orders/{order} | orders.update | @update | redirect → show ("Order updated."); INV-4-d: `client_id` (the picker), the order keeps her name |
| DELETE | /orders/{order} | orders.destroy | @destroy | from its own page → index, from the list → back ("Order deleted."); never refused (INV-14) |
| POST | /orders/{order}/lines/{line}/deliveries | orders.lines.deliveries.store | OrderDeliveryController@store | redirect → show (INV-14: Mark delivered, off the shelf) |
| POST | /orders/{order}/lines/{line}/deliveries/back | orders.lines.deliveries.destroy | OrderDeliveryController@destroy | redirect → show (INV-14: back on the shelf) |
| POST | /orders/{order}/lines/{line}/cancellations | orders.lines.cancellations.store | OrderCancellationController@store | redirect → show (INV-14: no stock moves) |

Settings › Catalogue (S-21/S-22): for each of `units`, `material-categories` and `product-categories`, `GET settings/<list>` (page `settings/<list>`),
`POST`, `PUT …/{id}`, `DELETE …/{id}`, `PATCH …/{id}/archive` and `PATCH …/{id}/restore`, named `settings.<list>.*`. Option lists for forms and
filters come from the shared `reference` once-prop, not from page props.

The index pages accept the query parameters `search`, `category`, `status` and `cant_produce` (products), `low_stock` (materials),
`product_id`, `period`, `record`, `record_product_id` (sales), `sort` and `page`. The dashboard accepts `period`. Orders accept `search`
(client, note, or a line's product name or SKU) and `page`.
Pagination: 25 per page, `->withQueryString()`. Every write persists (Phase 3).

### Preview layer (retired 2026-10-13, ADR-0006)
`app/Mock/` and `public/mock/` were removed by S-17; an arch test forbids `App\Mock`. Photos live on the `public` disk (`photo_url` accessor,
`App\Services\Photos\PhotoStorage`; production needs `php artisan storage:link`).

### Shared Inertia props (HandleInertiaRequests)
`name`, `auth.user`, `sidebarOpen` (starter kit) and `app.currency` / `app.locale` / `app.today` (typed in `resources/js/types/global.d.ts`).
Toasts use Inertia 3's native flash: `Inertia::flash('toast', ['type' => 'success', 'message' => …])`, shown by the starter kit's `<Toaster>`.

## 6. Frontend structure

```
resources/js/
├── pages/
│   ├── dashboard.tsx
│   ├── materials/  index.tsx · create.tsx · edit.tsx · show.tsx
│   ├── products/   index.tsx · create.tsx · edit.tsx · show.tsx
│   ├── orders/     index.tsx · create.tsx · edit.tsx · show.tsx   (S-48, S-49)
│   └── sales/      index.tsx
├── components/
│   ├── ui/                 # shadcn — generated via `npx shadcn@latest add …`, never hand-edited
│   ├── dashboard/          KPI cards, top sellers, needs restock, alerts
│   ├── materials/          material-form · materials-table · stock-badge · restock form · history list · usage table
│   ├── products/           product-form · bom-editor · bom-table · cost-breakdown-card
│   ├── orders/             orders table · delete dialog · order form · order lines editor (S-48) · order header · line card ·
│   │                       stage figure · progress status · move-units dialog (S-49) · materials move table · use-move-preview (S-53)
│   ├── sales/              sales table · sale form
│   ├── settings/           reference manager (units, material and product categories): table, row actions, form dialogs (S-22)
│   └── shared/             money · quantity · page-header · empty-state · confirm-delete-dialog · pagination · filters-bar ·
│                           photo-thumb · photo-field · stat-card · callout · capacity-badge · product-status-badge
├── hooks/                  use-flash-toast (starter kit) · use-app-settings · use-debounced-value
├── layouts/                # starter kit (sidebar layout; add Materials/Products nav items)
├── lib/                    format.ts (Intl money/quantity/percent) · utils.ts · reference.ts (options from the shared `reference` prop)
├── types/
│   ├── index.d.ts          # starter kit (auth, nav)
│   └── domain.ts           # THE CONTRACT — mirrors API Resources (snake_case, decimals as strings)
├── actions/ · routes/      # Wayfinder — GENERATED, never edit, never commit
└── **/*.test.tsx           # colocated Vitest + React Testing Library tests
```

Principles:
- **Pages are thin.** They read props, set `<Head>`, and compose components. Logic sits in components and hooks that can be tested without Inertia.
- **The server is the source of truth for numbers.** The UI only *formats* decimal strings (`Intl.NumberFormat`). It never adds or multiplies money.
- **Forms**: Inertia `<Form>` / `useForm` with Wayfinder `.form()` / `.url()`. Field errors come from the Laravel validation bag. Toasts come from flash messages.
- **Accessibility**: WCAG 2.2 AA. Every input has a label, controls are keyboard-reachable, status is never conveyed by colour alone.

## 7. Key screens (MVP)

Approved mockup (2026-10-08): [docs/design/mockup/](design/mockup/README.md). Sidebar: Dashboard, Materials, Products, Orders (S-48), Sales.
Look: shadcn starter-kit layout, neutral surfaces, indigo "denim" primary `#2B3A86`, Instrument Sans + IBM Plex Mono for SKUs and codes,
tabular numbers, status badges with text + icon. Light and dark mode, usable at 375 px.

| Screen | Shows | Purpose |
|---|---|---|
| Dashboard | Period select (Last 30 days default). Alert per product that can't be produced. KPI cards: total sales, units sold, inventory value, needs restock (low · out), can't produce (of N products). **Top 5 products sold** with a Units / Revenue toggle. Needs-restock list. Recent sales. | At-a-glance status |
| Orders (S-48) | Search box; table of orders (order date, client, "50 × Denim Jacket" per product, units, note) with Edit and Delete; cards at phone width. **New order** / **Edit order**: client, order date, note, and a products editor (one line per product with its quantity, up to 50) | What the workshop has promised to make; changes no stock, sale or figure |
| Sales | Totals (total sales, units, count, average sale); search, period and product filters; sales table with edit / delete; **Record a sale** panel (active products only, unit price pre-filled from the selling price, date, note; stock unchanged) | Sales log (decision 1) |
| Materials list | Thumbnail, name + SKU, category, stock + unit, reorder at, unit cost, stock value, status badge, **used in** (# products); search, category, "needs restock", sort; per-row **Restock** quick form and **History** panel | Manage inventory (decision 4) |
| Material form | All material fields with unit-aware inputs + **photo** upload / replace / remove | Create/edit (decision 2) |
| Material detail | Photo, KPIs, below-reorder callout, details; **What you can make with it**: per product need per unit, units this stock covers, can make now, limited by (bottleneck flag) + **next-limit suggestion**; Restock; full History; delete disabled with the reason when used | Impact view (decision 3) |
| Products list | Thumbnail, name + SKU + # materials, category, status, **unit cost**, price · margin, **can produce**, **bottleneck**, sold (30 d); "can't produce" filter | **Objective #4** |
| Product detail | Photo, **can produce now** hero, unit cost, sold (30 d), bottleneck callout, cost breakdown with **selling price and margin**, **composition table** (material, qty, waste, effective qty, unit cost, line cost, stock, units possible, bottleneck highlight), recent sales | **Objective #2** (decision 5) |
| Product form | Details, costs and **selling price**, photo, **BOM editor** (searchable material picker, qty with unit suffix, waste %, placement notes, add / remove / move rows) | **Objective #3** |

## 8. Quality, testing and definition of done

Test the **risk**, not the code. Every subtask is tagged CRITICAL or NON-CRITICAL by the tech-lead (see [TEAM.md](TEAM.md) §Two-lane delivery)
and gets a **test budget** in the brief. Agents write to the budget — not more, not less. Rubric below:

| Level | Tooling | Owner | Rubric |
|---|---|---|---|
| Domain unit | Pest (no DB) | backend | 100 % of `App\Domain\*` branches; worked example from the skill with exact string assertions |
| Policy | Pest + `assertStatus(403)` | backend | 1 dataset per policy (guest / denied / allowed) |
| Action | Pest + `RefreshDatabase` | backend | 1 happy + 1 rollback-on-exception if transactional + 1 per business rule it enforces |
| Feature/HTTP | Pest + `RefreshDatabase` + `assertInertia` | backend | 1 happy per route + 1 validation **dataset** (5–10 rule combinations in one test) + 1 guest redirect |
| Resource contract | Pest `assertInertia` on one row | backend | 1 shape test per Resource; the `resources/js/types/domain.ts` edit ships in the same commit |
| N+1 regression | `expectQueryBudget()` / `DB::enableQueryLog` | backend | 1 per index page |
| Architecture | Pest `arch()` + presets | backend (set up), tech-lead (guards) | 1 test per layer rule from §3 (not per file) |
| Static analysis | Larastan (level 7; raise to 8 once the MVP is green) + Pint | backend | zero errors |
| Formatters | Vitest (jsdom) | frontend | 1 per format rule |
| Form editors (`BomEditor`, `ProductForm`, forms with validation branching) | Vitest + RTL + user-event | frontend | 1 happy + 1 error branch + 1 key edge, queries by role / label |
| Page | Vitest + RTL | frontend | 1 render-with-props smoke that shows the critical values (unit cost, can produce, bottleneck) |
| Lint/format/types | `npm run check`, `npm run types:check` | frontend | zero warnings (`denyWarnings: true`) |
| E2E smoke | Pest 4 browser tests (Playwright) | frontend | 1 golden path per feature (`material → product with BOM → capacity shown`) |

**Skip these (both sides):** framework glue (Request extends Request, Resource maps field 1:1), getters/setters, per-column assertions when a shape
test covers them, repeated datasets, snapshots, implementation-detail queries (`getByTestId` where `getByRole` works), private methods, pure
shadcn/ui wrappers, empty-state components.

**Reliability patterns (both sides):** `travelTo()` / `vi.setSystemTime` for date-dependent code; factories valid-by-default; `waitFor` always wraps
a positive assertion with a tight timeout; behaviour not internals; one assertion focus per test.

**Definition of Done** for a story: every acceptance criterion ships its own commit · tests written to budget and green · `composer test`,
`npm run check`, `npm run types:check`, `npx vp test` and `npm run build` green · PostgreSQL parity green when the diff touches migrations, queries
or seeders · contract (`resources/js/types/domain.ts`) in sync · tech-lead verdict **APPROVED** (full checklist for CRITICAL, fast lane for NON-CRITICAL) ·
every acceptance criterion of the story card has evidence, the product-owner's acceptance review is done and **the human accepted the story**
(product side: `invory-product-owner` skill §7).

## 9. Reliability and security baseline

- `Model::shouldBeStrict(! app()->isProduction())` catches lazy loading (N+1), silently discarded attributes and missing attributes in dev and tests.
- `DB::prohibitDestructiveCommands(app()->isProduction())`.
- All multi-row writes (product + BOM sync) run inside `DB::transaction`.
- Mass assignment only from `$request->validated()`. Every model has explicit `$fillable`.
- Authorization goes through Policies on every action, including reads. Every query on workshop data is limited to the current workshop by a
  shared rule (the `BelongsToWorkshop` global scope, ADR-0013); Policies check the workshop again and answer 404 for another workshop's record.
- No raw SQL with interpolated input. No `dangerouslySetInnerHTML`.
- Money and quantities are never floats, on either side of the wire.
- Foreign keys are enforced. Delete protections apply to referenced materials.

## 10. Scalability path (post-MVP, designed for but not built)

| Need | Plan | Why the MVP is ready |
|---|---|---|
| Large catalogs / sort by capacity | Denormalized `product_metrics` (unit_cost, max_producible, bottleneck_id), recomputed by a queued job on `MaterialUpdated` / `ProductComponentsSynced` events | All maths is behind one service and one pure calculator |
| Stock history and audit | `stock_movements` ledger (receipt, adjustment, consumption); `quantity_on_hand` becomes a cached sum | Stock changes only go through actions |
| Purchase vs consumption units | `unit_conversions` (roll → m, cone → m) | Unit is an enum with a single owner |
| Sizes and variants | `product_variants` with per-size consumption factors | BOM lines are an isolated table |
| Sub-assemblies (multi-level BOM) | Polymorphic component (material **or** product), recursive costing in the domain | Calculator works on `BomLine` value objects, not models |
| Suppliers and purchasing | `suppliers` table, purchase orders, reorder suggestions from `reorder_level` | `supplier_*` fields already captured |
| Several people per workshop | Invitations and roles on `users.workshop_id`; no data moves ([ADR-0013](adr/0013-one-workshop-per-account.md)) | Data already belongs to the workshop, not the person |
| Integrations / mobile | `/api/v1` with Sanctum, reusing Actions and Resources | Controllers are thin and Resources already exist |
| Roles | Policies gain role checks (owner, planner, viewer) | Policies already wired everywhere |
| Cost history | Snapshot `CostBreakdown` per product on change | The breakdown is already an immutable value object |
| Containerised production | Production image (FrankenPHP/Octane or php-fpm + nginx) | App is developed and tested on PostgreSQL; CI runs the suite on Linux |
