export type Decimal = string; // decimals travel as strings (scale 4). Never do maths on them in TS.

export type Option<T extends string = string> = { value: T; label: string };

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};
export type Paginated<T> = {
    data: T[];
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        from: number | null;
        last_page: number;
        links: PaginationLink[];
        path: string;
        per_page: number;
        to: number | null;
        total: number;
    };
};

// Codes from the reference tables (ADR-0008): units and categories are company-managed data, not a fixed list.
export type MaterialCategory = string;
export type UnitOfMeasure = string; // a `units.code`, for example 'm'
export type StockStatus = 'in_stock' | 'low' | 'out';

// Stock per colour of a material (INV-21, ADR-0029): one stock for all colours, or a quantity (and optionally a cost) per colour.
export type MaterialStockMode = 'single' | 'per_colour';
export type MaterialCostMode = 'same' | 'per_colour';
export type MaterialColourStock = {
    colour: Colour;
    quantity_on_hand: Decimal;
    unit_cost: Decimal | null; // cost per colour only
    stock_value: Decimal | null; // quantity × unit_cost, scale 4; cost per colour only
    stock_status: StockStatus;
    removable: boolean;
    remove_reason: string | null; // "Indigo has 250 m in stock, so it can't be removed." / "Black has history, so it can't be removed."
};

export type Material = {
    id: number;
    sku: string;
    name: string;
    category: MaterialCategory;
    category_label: string;
    unit: UnitOfMeasure;
    unit_label: string;
    unit_cost: Decimal;
    quantity_on_hand: Decimal;
    reorder_level: Decimal | null;
    stock_value: Decimal; // quantity_on_hand × unit_cost, scale 4
    stock_status: StockStatus; // computed server-side, see rule below
    stock_mode: MaterialStockMode; // 'single' for every material before INV-21
    cost_mode: MaterialCostMode; // 'same' with 'single'
    colours: MaterialColourStock[]; // Settings › Colours order; [] for one stock. quantity_on_hand is their total
    unit_cost_range: DecimalRange | null; // cost per colour only: lowest–highest colour cost ("8.5000"–"9.2000"); null otherwise
    stock_callout: { title: string; detail: string } | null; // per-colour material that needs restock (the sentences of the UI card); null when fine, for one stock, and for a material that is out with no reorder level (keep the one-stock callout)
    colours_restock_summary: string | null; // "3 of 20 colours need restock"; more than 8 colours only
    restock_colours: string | null; // list Status line: "Black"; "Camel, Black, Light wash and 2 more"; null when none or one stock
    supplier_name: string | null;
    supplier_reference: string | null;
    color: string | null;
    composition: string | null;
    notes: string | null;
    photo_url: string | null; // public URL of the photo, or null (no photo)
    used_in_count: number; // non-deleted products whose composition uses this material
    created_at: string; // ISO-8601
    updated_at: string;
};

export type MaterialSort =
    | 'name'
    | '-name'
    | 'sku'
    | '-sku'
    | 'quantity_on_hand'
    | '-quantity_on_hand'
    | 'unit_cost'
    | '-unit_cost'
    | 'updated_at'
    | '-updated_at';

export type MaterialFilters = {
    search: string | null;
    category: MaterialCategory | null;
    low_stock: boolean; // true → stock_status in (low, out)
    sort: MaterialSort; // default 'name'
};

/** Fields the material form submits (strings for decimals). */
export type MaterialFormData = {
    sku: string;
    name: string;
    category: MaterialCategory; // '' until chosen
    unit: UnitOfMeasure; // '' until chosen
    unit_cost: string;
    quantity_on_hand: string;
    stock_mode: MaterialStockMode;
    cost_mode: MaterialCostMode;
    // With stock_mode 'per_colour' the rows replace quantity_on_hand, and with cost_mode 'per_colour' they replace unit_cost too
    colours: {
        colour_id: number | '';
        quantity_on_hand: string;
        unit_cost: string;
    }[];
    reorder_level: string;
    supplier_name: string;
    supplier_reference: string;
    color: string;
    composition: string;
    notes: string;
    photo: File | null;
    remove_photo: boolean;
};

// Page props
export type MaterialsIndexProps = {
    materials: Paginated<Material>;
    filters: MaterialFilters;
    summary: { materials_count: number; inventory_value: Decimal }; // over all non-deleted materials, not just this page
    recent_history?: StockMovement[]; // deferred prop: newest 5 movements of each material on this page
};
export type MaterialCreateProps = Record<string, never>; // categories and units come from the shared `reference` prop
export type MaterialEditProps = { material: Material };
export type MaterialShowProps = {
    material: Material;
    usage: MaterialUsage[]; // bottleneck rows first, then by product name
    history: StockMovement[]; // newest first
};

// ---------------------------------------------------------------------------
// UI-first track (2026-10-08): products, sales, photos, stock history, usage.
// Decimals: scale-4 strings · percents: scale-2 strings · dates: 'YYYY-MM-DD'.
// ---------------------------------------------------------------------------

// A `product_categories.code` (ADR-0008), for example 'apparel'.
export type ProductCategory = string;
export type ProductStatus = 'draft' | 'active' | 'archived';
export type SalesPeriod =
    | 'last_7_days'
    | 'last_30_days'
    | 'this_month'
    | 'this_year';
// `cutting_return` is labelled "Back from cutting" (it fits the 16-character `stock_movements.type` column, so no column change)
export type StockMovementType =
    | 'created'
    | 'restock'
    | 'correction'
    | 'price_change'
    | 'cutting'
    | 'cutting_return'
    | 'colour_split' // "Split by colour": a material switched to Stock per colour (INV-21)
    | 'colour_join'; // "Joined into one stock": switched back to one stock (INV-21)

export type MaterialRef = {
    id: number;
    sku: string;
    name: string;
    unit: UnitOfMeasure;
};
export type ProductRef = {
    id: number;
    sku: string;
    name: string;
    photo_url: string | null;
};

/** A colour and a size of a product (INV-16). */
export type VariantRef = { colour: Colour; size: Size | null }; // size null for a "One size" product

/** What one colour of a product can make now. The figures are null for a colour that uses no material ("No composition"). */
export type ColourCapacity = {
    colour: Colour;
    guaranteed: number | null; // the smallest over the colour's sizes
    best: number | null; // the largest
    bottleneck: MaterialRef | null; // what limits `guaranteed`, at `binding_size`
    binding_size: Size | null; // the size that gives `guaranteed` ("(XL)"); null for a "One size" product too
    bottleneck_colour: Colour | null; // INV-21: this colour when the bottleneck keeps its stock per colour ("Black stock"); else null
    bottleneck_missing: boolean; // the bottleneck material lacks this colour
};

/** Where the guaranteed and the best figures are reached on a product with a By colour and size line (INV-16). */
export type CapacityByVariant = {
    binding: VariantRef; // the colour and size that limit `max_producible`: "(Black, size XL)"
    best_at: { colour: Colour; bottleneck: MaterialRef }; // "Best case: …, in Indigo — limited there by …"
};

export type Capacity = {
    max_producible: number | null; // null = no composition. The guaranteed figure: any mix of colours and sizes can be made
    bottleneck: MaterialRef | null; // null when max_producible is null. What limits the guaranteed figure
    best: number | null; // the most one colour and size can make on its own; = max_producible without a By colour and size line; null without a composition
    by_variant: CapacityByVariant | null; // null without a By colour and size line or a per-colour material, and when no colour and size has a composition
    bottleneck_colour: Colour | null; // INV-21: the colour of the stock that limits `max_producible` (the binding colour), when the bottleneck keeps its stock per colour
    bottleneck_missing: boolean; // the bottleneck material lacks that colour ("Light wash: no stock")
    bottleneck_stock: Decimal | null; // the bottleneck's stock in the binding colour (the material's stock for one stock; "0.0000" when missing); null without a bottleneck
    bottleneck_colour_status: StockStatus | null; // INV-21: the status of the bottleneck's stock in that colour ('out' when the material lacks it); null for a one-stock bottleneck
};

/** What a material kept per colour holds for one colour of a product (INV-21). */
export type ColourStockReading = {
    colour: Colour;
    missing: boolean; // the material doesn't have this colour
    stock_on_hand: Decimal; // "0.0000" when missing
    units_possible: CountRange; // lowest and highest over the colour's sizes; 0–0 when missing
};

/** A figure from its lowest to its highest over every colour and size (INV-16); min = max when nothing varies. */
export type DecimalRange = { min: Decimal; max: Decimal };

export type Margin = {
    amount: DecimalRange; // selling_price − unit_cost: min = selling price − highest unit cost, may be negative
    percent: DecimalRange | null; // amount ÷ selling_price × 100 (scale 2); null when selling_price is 0
};

export type CostBreakdown = {
    material_cost: DecimalRange | null; // null when no colour and size has a unit cost (every colour lacks the cost of a material with cost per colour, INV-21)
    labor_cost: Decimal;
    overhead_cost: Decimal;
    unit_cost: DecimalRange | null; // null in the same case
};

/** How a composition line gets its quantity (INV-16): one quantity for every colour and size, or one per colour and size. */
export type ComponentQuantityMode = 'same' | 'by_variant';

/** One filled cell of a `by_variant` line: > 0, in the material's unit. A colour and size with no cell don't use the material. */
export type QuantityCell = {
    colour_id: number;
    size_id: number;
    quantity: Decimal;
};

export type ProductComponentLine = {
    id: number;
    position: number; // 1-based display order
    material: MaterialRef & {
        photo_url: string | null;
        stock_status: StockStatus;
        reorder_level: Decimal | null;
        stock_mode: 'single' | 'per_colour'; // INV-21: One stock for all colours, or a stock per colour
        cost_mode: MaterialCostMode; // INV-21: 'same' with one stock
    };
    quantity_mode: ComponentQuantityMode;
    quantities: QuantityCell[]; // [] on a `same` line; colour list order, then size order
    quantity: Decimal | null; // per unit of product, in the material's unit; null ("Varies") on a `by_variant` line
    waste_percent: Decimal; // scale 2
    effective_quantity: Decimal | null; // null on a `by_variant` line
    unit_cost: Decimal; // the material's unit cost
    line_cost: Decimal | null; // null on a `by_variant` line
    stock_on_hand: Decimal; // the material's total when its stock is per colour
    units_possible: number | null; // null on a `by_variant` line
    stock_by_colour: ColourStockReading[] | null; // INV-21: null for a one-stock material; else the product's colours that use the line, list order
    is_bottleneck: boolean;
    notes: string | null; // placement, e.g. "Front placket"
};

export type ProductListItem = {
    id: number;
    sku: string;
    name: string;
    category: ProductCategory;
    category_label: string;
    status: ProductStatus;
    status_label: string;
    photo_url: string | null;
    components_count: number;
    unit_cost: DecimalRange | null; // null when no colour and size has a unit cost (INV-21)
    selling_price: Decimal | null;
    margin: Margin | null; // null when selling_price is null
    capacity: Capacity;
    units_sold_last_30_days: number;
};

/** One size of the workshop's list (S-58, INV-18). Later stories (S-60, S-61, S-56) refer to a size by its id. */
export type Size = { id: number; label: string }; // "S", "36", "One size"

/** Finished units of a product on the shelf in one size (S-56). */
export type FinishedStockSize = { size: Size; units: number };
/** One colour of a product with its finished units per size (INV-2). */
export type FinishedStockColour = {
    colour: Colour;
    units: number; // the colour's total
    sizes: FinishedStockSize[]; // every size of the list, in order, 0 included
};
/** Every size of the product's list, in order, 0 included; `units` is their sum. INV-2: `colours` is every colour of the product, in list order, 0 included; `units` and `sizes` are the totals over every colour. */
export type FinishedStock = {
    units: number;
    sizes: FinishedStockSize[];
    colours: FinishedStockColour[];
};

/** One variant (a colour in a size) of a product and its barcode (INV-8). */
export type VariantBarcode = {
    size: Size;
    sku: string; // "PRD-JKT-001-IND-S"; "PRD-TOT-001-CAM" for a "One size" product
    barcode: string | null; // the 13 digits; null = "No barcode yet"
    shared_with: Pick<ProductRef, 'id' | 'sku'>[]; // other non-deleted products showing it, by SKU; [] without a barcode
};
export type ColourBarcodes = {
    colour: Colour;
    missing: number;
    variants: VariantBarcode[];
}; // every size, in order
export type ProductBarcodes = {
    missing: number; // the product's total: "4 missing", "Generate missing barcodes (4)"
    missing_names: string | null; // the list only: "Black M and L, and Light wash S, M, L and XL"; null when nothing is missing
    with_barcode: number; // "Its 12 barcodes are kept…"
    colours: ColourBarcodes[]; // every colour of the product, in list order
};

export type Product = {
    id: number;
    sku: string;
    name: string;
    category: ProductCategory;
    category_label: string;
    sizes: Size[]; // the product's own sizes, in list order, at least one (INV-18, ADR-0028)
    one_size: boolean; // its only size is the workshop's flagged One size
    sizes_line: string; // the badge, written by the server: "One size", "Size M", "Sizes S, M, L, XL", "Sizes XS to XXXL", "Sizes XS, S, M and 4 more"
    status: ProductStatus;
    status_label: string;
    description: string | null;
    photo_url: string | null;
    labor_cost: Decimal;
    overhead_cost: Decimal;
    selling_price: Decimal | null;
    cost: CostBreakdown;
    margin: Margin | null; // null when selling_price is null
    capacity: Capacity;
    capacity_by_colour: ColourCapacity[] | null; // one row per colour, in colour list order; null without a By colour and size line
    components: ProductComponentLine[]; // ordered by position
    colours: Colour[]; // in list order; at least one for every product saved through the form
    created_at: string; // ISO-8601
    updated_at: string;
};

export type ProductFilters = {
    search: string | null; // name or SKU
    category: ProductCategory | null;
    status: ProductStatus | null;
    cant_produce: boolean; // true → max_producible = 0
};

/**
 * Query of `GET materials/options` (route `materials.options`), the picker's typeahead. The response is a bare `MaterialOption[]`:
 * the first `limit` (default 20, max 50) non-deleted materials whose name or SKU contains `search` (case-insensitive), by name then
 * id, followed by the `include`d ids (max 50) that were not among them. An `include`d id that is soft-deleted or unknown is skipped.
 */
export type MaterialOptionsQuery = {
    search?: string;
    limit?: number;
    include?: number[];
};

/** A material the composition editor can pick. */
export type MaterialOption = MaterialRef & {
    unit_label: string;
    unit_cost: Decimal;
    quantity_on_hand: Decimal;
    stock_status: StockStatus;
};

export type ProductComponentFormRow = {
    material_id: number | '';
    quantity_mode: ComponentQuantityMode;
    quantity: string; // the `same` quantity; '' on a `by_variant` line
    quantities: Record<number, Record<number, string>>; // by colour id, then size id; '' = no cell; {} on a `same` line
    waste_percent: string;
    notes: string;
};

/** Fields the product form submits (strings for decimals). */
export type ProductFormData = {
    sku: string;
    name: string;
    category: ProductCategory; // '' until chosen
    status: ProductStatus | '';
    description: string;
    labor_cost: string;
    overhead_cost: string;
    selling_price: string; // '' = no selling price
    photo: File | null;
    remove_photo: boolean;
    colours: number[]; // colour ids, at least one
    sizes: number[]; // size ids, at least one; One size only alone
    components: ProductComponentFormRow[];
};

export type Sale = {
    id: number;
    product: ProductRef;
    quantity: number; // whole units
    unit_price: Decimal;
    total: Decimal; // quantity × unit_price, computed server-side
    sold_on: string; // 'YYYY-MM-DD'
    note: string | null;
};

export type SalesFilters = {
    search: string | null; // product name, SKU or note
    product_id: number | null;
    period: SalesPeriod; // default 'last_30_days'
};

export type SalesTotals = {
    revenue: Decimal;
    units_sold: number;
    sales_count: number;
    average_sale: Decimal | null; // null when sales_count = 0
};

/** Every non-deleted product (filter). The "Record a sale" form lists only status 'active'. */
export type SaleProductOption = ProductRef & {
    status: ProductStatus;
    selling_price: Decimal | null; // pre-fills the unit price
};

/** Fields the sale form submits. */
export type SaleFormData = {
    product_id: number | '';
    quantity: string;
    unit_price: string;
    sold_on: string; // 'YYYY-MM-DD'
    note: string;
};

/** A product as an order shows and offers it. `deleted` = soft-deleted: shown by name, without a link. */
export type OrderProduct = {
    id: number;
    sku: string;
    name: string;
    status: ProductStatus;
    deleted: boolean;
};

/** An order's or a line's status (INV-14): from its delivered and cancelled units, worked out by the server. */
export type OrderProgress =
    | 'not_started'
    | 'in_progress'
    | 'delivered'
    | 'cancelled';

/** The hand-set order status (INV-32): the thirteen fixed words, in the workshop's order. The labels never live here: every screen reads `order_status_label` or the server's options. */
export type OrderStatus =
    | 'confirme'
    | 'nrp'
    | 'realisation'
    | 'pickup'
    | 'en_cours_de_livraison'
    | 'annuler'
    | 'echange'
    | 'en_attente'
    | 'numero_incorrecte'
    | 'reportee'
    | 'achat_tissu'
    | 'disponible_en_stock'
    | 'remboursement';

/** How an order line counts its units (S-60, ADR-0016). */
export type OrderLineSizeMode =
    | 'by_size' // the line's size list has several sizes: a quantity and a move per size
    | 'one_size' // a "One size" product: one "Quantity" field and one "How many units?" field, as before
    | 'before_sizes'; // recorded before sizes: kept as "One size" whatever the product's sizes (S-60 AC-5)

/** One colour and size of an order line (S-60, S-61, INV-13). Only cells ordered (quantity ≥ 1); its four stages add up to its quantity. */
export type OrderLineSize = {
    colour: Colour; // INV-13: rows come by colour (list order), then size
    size: Size;
    quantity: number;
    to_deliver: number; // quantity − delivered − cancelled, computed server-side (INV-14)
    delivered: number;
    cancelled: number;
};

export type OrderLine = {
    id: number;
    product: OrderProduct;
    quantity: number; // whole units, 1 … 1 000 000
    unit_price: string | null; // INV-39: the product's selling price at save, scale 4; null = No price
    to_deliver: number; // quantity − delivered − cancelled, computed server-side (INV-14)
    delivered: number;
    cancelled: number;
    size_mode: OrderLineSizeMode;
    sizes: OrderLineSize[]; // by colour (list order), then size order, at least one; the line's own figures are their sums (server-side)
    status: OrderProgress;
    status_label: string; // "Not started", "In progress", "Delivered", "Cancelled"
};

export type Order = {
    id: number;
    client: string;
    ordered_on: string; // 'YYYY-MM-DD'
    note: string | null;
    delivery_city: string | null; // INV-39: the order's own delivery city; null when not set
    delivery_address: string | null; // INV-39: Address 1, one line; null when not set
    total_price: string | null; // INV-39: the saved total, decimal string at scale 4; null = No price
    lines: OrderLine[]; // in the order entered (position)
    units: number; // sum of the lines' quantities, computed server-side
    unpriced_lines: number; // INV-39: the loaded lines with no saved unit price (the partial note), computed server-side
    to_deliver: number; // the lines summed, server-side (INV-14); the three counts add up to `units`
    delivered: number; // "5 of 80 units delivered"
    cancelled: number;
    status: OrderProgress; // the order's status ("Not started", "In progress", "Delivered", "Cancelled")
    status_label: string;
    order_status: OrderStatus; // INV-32: the hand-set label, e.g. "confirme"; `status` above stays the automatic delivery state
    order_status_label: string; // its word from the server, e.g. "Confirmé"
    client_id: number | null; // INV-4: her id (Edit order's picker, the Client filter); null only for an order put away by INV-4's migration
    client_details: ClientRef | null; // INV-4: who she is — the order page and the Orders/client lists (INV-38); null on Edit order
};

export type OrderStatusFilter = 'open' | 'delivered' | 'cancelled' | 'all';

export type OrderFilters = {
    search: string | null; // client, note, or a line's product name or SKU
    status: OrderStatusFilter; // the Delivery filter ('open' when the URL has none)
    order_status: OrderStatus | 'all'; // INV-32: the hand-set Order status filter; 'all' when the URL has none
    client: number | null; // INV-4: one client's orders; null for "All clients" (an id that isn't a client of the workshop too)
    sort: 'date' | 'status'; // INV-38: Date or Status; 'date' when the URL has none (the default is omitted from the URL)
    direction: 'asc' | 'desc'; // its direction; 'desc' (newest first, or the thirteen reversed) when the URL has none
};

/** Every line of every open order of the workshop, whatever the search and the filter (S-50). */
export type OpenOrderTotals = {
    open_orders: number;
    to_deliver: number; // INV-14: units To deliver on open orders; never Delivered or Cancelled
};

export type OrderLineFormRow = {
    product_id: number;
    // INV-13: colour id → size id → the quantity typed ('' counts 0). A "One size" line (or one recorded before sizes) has its one size id.
    // Errors: lines.N.units (the line) and lines.N.units.<colour id>.<size id> (a cell).
    units: Record<number, Record<number, string>>;
};

/** Where a client found the workshop (INV-4): a fixed list, in this order. */
export type ClientSource =
    | 'instagram'
    | 'facebook'
    | 'tiktok'
    | 'whatsapp'
    | 'website'
    | 'walk_in'
    | 'word_of_mouth'
    | 'other';

/** Who a client is (INV-4): every client line, picker option and chosen client. */
export type ClientRef = {
    id: number;
    name: string;
    phone: string; // as the screens show it: "22 345 678", or a number abroad as typed with single spaces
    city: string;
    source: ClientSource | null;
    source_label: string | null; // "Instagram", "Walk-in / shop"…; null with no source
    source_other: string | null; // only with 'other': "Fashion fair Sousse"
};

/** A client with her orders (INV-4): the Existing client block, the client page and the Clients list. */
export type ClientSummary = ClientRef & {
    orders: number; // her orders still shown
    open_orders: number; // the Orders list's "open": units still to ship
    last_order_on: string | null; // 'YYYY-MM-DD'; null with no order
};

/** `GET clients/lookup?phone=` or `?name=` (INV-4-b): the client with that phone (its digits) or name (ignoring capitals). */
export type ClientLookup = { client: ClientSummary | null };

/** The Clients page's filters (INV-4): in the page address, combined. */
export type ClientFilters = {
    search: string | null; // name, city, or the digits of a phone ("22 345")
    source: ClientSource | null;
};

export type ClientsIndexProps = {
    clients: Paginated<ClientSummary>; // 25 a page, A → Z
    filters: ClientFilters;
    client_sources: Option<ClientSource>[];
    cities: string[]; // for the Add client window's City
    has_clients: boolean; // any client at all: tells "No clients yet" from "No client matches"
};

/** The client page (INV-4): her figures and her orders, "All orders" by default. */
export type ClientShowProps = {
    client: ClientSummary;
    orders: Paginated<Order>; // newest first, 25 a page
    filters: { status: OrderStatusFilter };
    statuses: Option<OrderStatusFilter>[];
};

/** `GET clients/options` (INV-4): the picker's search. */
export type ClientOptionsQuery = {
    search?: string;
    limit?: number;
    include?: number[];
};

/**
 * The Add client window posts `ClientFields` to `clients.store`. Errors: name, phone, city, source_other, and `phone_taken_by` (the id
 * of the client whose phone it is, as a string) with "22 345 678 is already the phone of Amira Ben Salah." on phone. Then the flash
 * `client_created` carries the new `ClientRef`.
 */

/** The Client card's fields (New order) and the Add client window's. Errors: client.phone, client.name, client.city, client.source_other. */
export type ClientFields = {
    phone: string;
    name: string;
    city: string;
    source: ClientSource | '';
    source_other: string;
};

/**
 * Fields the order form submits. Errors come back as client.phone, client.name, client.city, client.source_other (New order), ordered_on, order_status,
 * delivery_city, delivery_address, note, lines, lines.N.product_id, lines.N.units (the line) and lines.N.units.<colour id>.<size id> (a cell; INV-13).
 */
export type OrderFormData = {
    client?: ClientFields; // New order only (INV-4): the server finds the client by the phone's digits, or adds her
    client_id?: number | ''; // Edit order only (INV-4): the client chosen in the picker; '' → "Choose a client."
    ordered_on: string; // 'YYYY-MM-DD'
    order_status: OrderStatus; // INV-32: always one of the thirteen, "confirme" on New order, the saved word on Edit order
    delivery_city: string; // INV-39: the order's delivery city; '' when not set
    delivery_address: string; // INV-39: Address 1, one line; '' when not set
    note: string;
    lines: OrderLineFormRow[];
};

export type OrdersIndexProps = {
    orders: Paginated<Order>;
    filters: OrderFilters;
    statuses: Option<OrderStatusFilter>[]; // "Open orders", "Delivered", "Cancelled", "All orders", from the server
    order_statuses: Option<OrderStatus>[]; // INV-32: the thirteen words, in order, for the list's pill
    order_status_filters: Option<OrderStatus | 'all'>[]; // INV-32: "All statuses", then the thirteen, for the Order status filter
    totals: OpenOrderTotals;
    has_orders: boolean; // any order at all in the workshop, whatever its status
    client_filter: ClientRef | null; // INV-4: the client chosen in the Client filter
};
/** The answer of `PATCH orders/{order}/status` (INV-32-d): the saved key and its word. */
export type OrderStatusChange = {
    order_status: OrderStatus;
    order_status_label: string;
};
/** A product as the order forms' search and quantity grid show it (INV-13): its sizes and its shelf stock per colour and size. */
export type OrderStockProduct = {
    product: OrderProduct & {
        photo_url: string | null;
        selling_price: string | null; // INV-39: the product's current price, scale 4; null = No price
    };
    sizes: Size[]; // the product's list, in order
    one_size: boolean; // a "One size" product: one column per colour (Colour · Stock / Colour · Quantity)
    stock: FinishedStock; // every colour of the product, in list order, 0 included
};
/** `GET orders/products/search?q=` (INV-13): at most 6 active products, by name; `total` counts every match ("Showing 6 of 14"). */
export type OrderProductSearch = {
    total: number;
    products: OrderStockProduct[];
};
export type OrderCreateProps = {
    cities: string[]; // the workshop's clients' cities, A → Z, each once (City suggests them)
    client_sources: Option<ClientSource>[]; // the eight sources, in order, with their words
    client_preset: ClientSummary | null; // from a client page (`?client=<id>`): her, shown as Existing client
    order_statuses: Option<OrderStatus>[]; // INV-32: the thirteen words, in order, for the form's Order status field
};
export type OrderEditProps = {
    order: Order;
    line_products: OrderStockProduct[]; // INV-13: each line's product with its sizes and shelf stock, in line order
    cities?: string[]; // INV-4: for the Add client window over the order; an optional prop, asked for (`only: ['cities']`) when it opens
    client_sources: Option<ClientSource>[];
    order_statuses: Option<OrderStatus>[]; // INV-32: the thirteen words, in order, for the form's Order status field
};
/** INV-14: counts that always add up to their total. */
export type TrackerCounts = {
    to_deliver: number;
    delivered: number;
    cancelled: number;
    total: number;
};
/** One colour and size of a line on the tracker, with the shelf now and what Mark delivered can take (min of To deliver and the shelf). */
export type TrackerRow = TrackerCounts & {
    size: Size;
    on_shelf: number;
    can_deliver: number;
    short: number; // INV-42: max(0, to_deliver - on_shelf), what production is short of for this colour and size
};
export type TrackerColour = TrackerCounts & {
    colour: Colour;
    rows: TrackerRow[];
};
export type TrackerLine = TrackerCounts & {
    id: number;
    product: OrderProduct;
    one_size: boolean; // colour rows only
    short_total: number; // INV-42: the sum of its rows' short, the caption's number ("The shelf is short by 39 units.")
    can_start: boolean; // INV-42: by size or One size, product not deleted and short_total > 0; the split control shows only when true
    status: OrderProgress;
    status_label: string;
    colours: TrackerColour[]; // in list order
};
/** The Order tracker of the order page (INV-14): deferred, rescued ("Couldn't load the tracker of this order."). */
export type OrderTracker = TrackerCounts & {
    status: OrderProgress;
    status_label: string;
    lines: TrackerLine[];
};
export type OrderShowProps = { order: Order; tracker?: OrderTracker };
/**
 * What Mark delivered (`orders.lines.deliveries.store`), its move back (`orders.lines.deliveries.destroy`) and Cancel units
 * (`orders.lines.cancellations.store`) post. Errors: `cells` (the window) and `cells.<colour id>.<size id>` (a field).
 */
export type OrderCellsFormData = {
    cells: Record<number, Record<number, string>>;
};

// ---------------------------------------------------------------------------
// Restocks of finished products (INV-3, ADR-0022). Whole units only.
// ---------------------------------------------------------------------------

/** A product as the restock pages name it; `deleted` → "Denim Jacket (deleted)", with no link. */
export type RestockProductRef = {
    id: number;
    name: string;
    sku: string;
    status: ProductStatus;
    deleted: boolean;
};
/** One product's card on New restock: its sizes and what each colour and size has on the shelf ("now 2"). */
export type RestockLine = {
    product: RestockProductRef;
    sizes: Size[]; // the product's list, in order
    one_size: boolean; // a "One size" product: one field per colour
    stock: FinishedStock;
};
/** A row of the Restocks list. */
export type RestockSummary = {
    id: number;
    restocked_on: string; // 'YYYY-MM-DD'
    reference: string | null;
    units: number; // the restock's total
    products: { name: string; units: number }[]; // the first two, in the order added
    more_products: number; // "and 2 more"
    recorded_by: string | null; // null once that account is deleted ("—")
    undone: boolean;
};
/** One product of the restock panel: only the colours that got units, in list order, and every size of the list. */
export type RestockBlock = {
    product: RestockProductRef;
    sizes: Size[];
    one_size: boolean;
    units: number;
    rows: { colour: Colour; units: number[]; total: number }[]; // `units` follows `sizes`
    totals: number[] | null; // per size; only with two colours or more
};
/** The restock panel. Times are the workshop's wall-clock time: "2026-10-25T14:32". */
export type RestockDetail = RestockSummary & {
    note: string | null;
    recorded_at: string;
    products_count: number;
    undone_at: string | null;
    undone_by: string | null; // null while not undone, or once that account is deleted
    blocks: RestockBlock[];
    undo_refusal: string | null; // why Undo restock can't be pressed; null when it can (or is undone)
};
/** The Restocks page's address: the filters and the open panel. */
export type RestockFilters = {
    search: string | null;
    product: number | null;
    restock: number | null;
};
export type RestocksIndexProps = {
    restocks: Paginated<RestockSummary>; // 25 a page, newest first
    filters: RestockFilters;
    product_filter: RestockProductRef | null; // the product chosen in the Product filter
    has_restocks: boolean; // tells "No restocks yet" from "No restock matches"
    restock: RestockDetail | null; // the open panel (`?restock=`); reload it alone with `only: ['restock']`
};
export type RestockCreateProps = {
    preset: RestockLine | null; // from a product page (`?product=`): that product's line, already there
};
/** `GET restocks/products/options` (the picker and the Product filter): `search`, `limit` ≤ 50, `include`. Returns `RestockProductRef[]`. */
export type RestockProductOptionsQuery = {
    search?: string;
    limit?: number;
    include?: number[];
};
/** `GET restocks/barcode?number=` (the scan field): the products, colour and size a number stands for, or why there are none. */
export type RestockBarcodeLookup =
    | {
          result: 'found';
          colour_id: number;
          size_id: number;
          matches: RestockLine[];
      } // by SKU; more than one: ask which
    | {
          result: 'invalid' | 'unknown' | 'colour_gone' | 'size_gone';
          message: string;
      }; // the red line, word for word
/**
 * New restock posts this to `restocks.store`. Errors: restocked_on, reference, note, products (nothing typed, a 51st product),
 * products.{i} (a line with nothing typed: under its table), products.{i}.product (deleted or changed since the page: at the top),
 * products.{i}.units.{colourId}.{sizeId} (a field).
 */
export type NewRestockFormData = {
    restocked_on: string; // 'YYYY-MM-DD'
    reference: string;
    note: string;
    from_product: number | null; // started from that product's page: saving comes back to it
    products: {
        product_id: number;
        units: Record<number, Record<number, string>>;
    }[]; // every colour × size, '' when not typed
};

/** One row of the move window's materials table (S-53), worked out by the server: the screen never computes. */
export type MaterialMoveRow = {
    material: MaterialRef;
    colour: Colour | null; // INV-21: the colour of a per-colour stock ("Denim 12oz · Indigo"); one row per material and colour, null for a one-stock material. An undo row: the colour it goes back into, or the one the material lost
    missing: boolean; // INV-21, start: the material has no stock of this colour ("No stock", in_stock "0.0000", short by the whole need)
    quantity: Decimal; // start_cutting: needed · back_to_start: what those units took
    in_stock: Decimal; // the material's stock now ("In stock")
    after: Decimal | null; // "Left after" / "After return"; null when short or not returned
    short_by: Decimal | null; // start_cutting, only when the stock is short: "Short by …" (every short row)
    not_returned: 'deleted' | 'unit_changed' | 'colour_missing' | null; // back_to_start: "Deleted, not returned" / "Unit changed, not returned" / "Light wash not on this material, not returned" (from `colour`)
};

export type StockMovement = {
    id: number;
    material_id: number;
    type: StockMovementType;
    type_label: string; // "Created", "Restock", "Correction", "Price change", "Cutting", "Back from cutting"
    occurred_on: string; // 'YYYY-MM-DD'
    quantity: Decimal | null; // created: opening stock · restock: quantity received · cutting (taken) and cutting_return (given back): positive
    quantity_before: Decimal | null; // correction, cutting, cutting_return only
    quantity_after: Decimal | null; // stock after the entry; null for price_change
    unit_price: Decimal | null; // created: opening unit cost · restock: unit price paid
    unit_cost_before: Decimal | null; // price_change only
    unit_cost_after: Decimal | null; // price_change only
    reference: string | null; // restock: PO or delivery note
    note: string | null; // correction: reason
    units: number | null; // cutting / cutting_return: the units of the order line
    // cutting / cutting_return of a by_size or several-colour line: the cells moved (units ≥ 1), in the line's order; null otherwise.
    // INV-13-e: `colour_id` and a label with the colour ("Indigo M", "Camel"); entries written before INV-13 have neither.
    sizes:
        | {
              size_id: number;
              colour_id?: number;
              label: string;
              units: number;
          }[]
        | null;
    order: { id: number; client: string } | null; // cutting / cutting_return (soft-deleted orders included)
    product_name: string | null; // cutting / cutting_return (soft-deleted products included)
    user_name: string | null; // who did it
    colour: Colour | null; // INV-21: the colour a per-colour material's entry is about; null for a one-stock entry and every entry before
    entry_group: string | null; // INV-21: uuid shared by the entries of one receipt or switch; null before INV-21
};

/** Fields the restock quick form submits. */
export type RestockFormData = {
    quantity: string;
    unit_price: string;
    received_on: string; // 'YYYY-MM-DD'
    reference: string;
    update_unit_cost: boolean; // default true; always sent
};

export type NextLimit = { material: MaterialRef; max_producible: number };

/** The lowest and highest of a whole number over colours and sizes; min = max when nothing varies (INV-16). */
export type CountRange = { min: number; max: number };

/** One product that uses the material shown ("What you can make with it"). */
export type MaterialUsage = {
    product: ProductRef & { status: ProductStatus; status_label: string };
    effective_quantity: Decimal | null; // needed per unit, waste included, in this material's unit; null ("Varies") only when the need differs across the variants that use this material
    units_covered: CountRange; // units this material's stock covers on its own; the lowest and highest over the colours and sizes that use it (a colour the material lacks is left out)
    max_producible: number; // units of the product that can be made now (whole composition; the guaranteed figure when the product varies)
    bottleneck: MaterialRef; // the material that limits the product (the binding colour and size's when it varies)
    is_bottleneck: boolean; // true when that material is this one
    product_varies: boolean; // the product has a By colour and size line
    next_limit: NextLimit | null; // only when is_bottleneck; null if it is the product's only material; for a product that varies, that of its binding colour and size
    by_colour: ColourStockReading[] | null; // INV-21: a material kept per colour: one reading per product colour that uses it, list order; null for a one-stock material
    bottleneck_colour: Colour | null; // INV-21: the colour of the bottleneck material's stock that limits the product; null for a one-stock bottleneck
    limit_colour: Colour | null; // INV-21: that colour when this material is the bottleneck (is_bottleneck), else null
};

export type TopProduct = {
    product: ProductRef;
    units_sold: number;
    revenue: Decimal;
    percent_of_top: Decimal; // bar length for this ranking, scale 2; '100.00' for the first
};

export type UnproducibleAlert = {
    product: ProductRef;
    bottleneck: MaterialRef & { stock_status: StockStatus };
};

export type DashboardStats = {
    revenue: Decimal;
    units_sold: number;
    sales_count: number;
    products_sold_count: number;
    inventory_value: Decimal;
    materials_count: number;
    needs_restock_count: number;
    low_stock_count: number;
    out_of_stock_count: number;
    unproducible_count: number; // products (any status) with max_producible = 0
    products_count: number; // non-deleted products
};

// Page props
export type ProductsIndexProps = {
    products: Paginated<ProductListItem>; // by name
    filters: ProductFilters;
    statuses: Option<ProductStatus>[];
};
export type ProductCreateProps = {
    statuses: Option<ProductStatus>[];
    category_sizes: Record<ProductCategory, number[]>; // the size ids each category suggests, this workshop, every category (archived included); no row = [the One size id]
    sizes: SizeOption[]; // every size of the workshop, in list order
    colours: Colour[]; // the workshop's whole list, in list order
};
export type ProductEditProps = ProductCreateProps & {
    product: Product;
    size_locks: Record<number, string>; // size id → why it can't be taken off (ProductSizeLock::tooltip), only the locked sizes
    one_size_lock: string | null; // why One size can't be chosen, or null
    other_sizes_lock: string | null; // why no other size can be chosen, or null
};
export type ProductShowProps = {
    product?: Product; // deferred prop
    sales_last_30_days?: { units_sold: number; revenue: Decimal }; // deferred prop
    recent_sales?: Sale[]; // deferred prop: newest 5
    finished_stock?: FinishedStock | null; // deferred prop (group 'stock'); null and listed in rescuedProps when it couldn't load
    barcodes?: ProductBarcodes | null; // deferred prop (group 'stock'); null and listed in rescuedProps when it couldn't load
    last_restock?: { restocked_on: string; units: number } | null; // INV-3: deferred (group 'stock'); null = "Not restocked yet."
};
export type SalesIndexProps = {
    sales: Paginated<Sale>; // sold_on desc, then id desc
    filters: SalesFilters;
    totals: SalesTotals; // for the filtered set
    periods: Option<SalesPeriod>[];
    products: SaleProductOption[]; // by name
    record: { product_id: number | null } | null; // non-null → open "Record a sale" on load
};
// A dashboard "Needs restock" row: a material and, for a per-colour one, the colours that need restock ("Black 40 m, Camel 0 m").
export type NeedsRestockMaterial = Material & { colours_text: string | null };
export type DashboardProps = {
    period: SalesPeriod;
    periods: Option<SalesPeriod>[];
    stats?: DashboardStats; // deferred prop (group 'primary'): KPI figures
    top_products?: { by_units: TopProduct[]; by_revenue: TopProduct[] }; // deferred prop (group 'primary'): max 5 each, for the period
    needs_restock?: NeedsRestockMaterial[]; // deferred prop: max 5, out first, then low; by name
    recent_sales?: Sale[]; // deferred prop: newest 5, any period
    alerts?: UnproducibleAlert[]; // deferred prop: every product that can't be produced, by name
};

// ---------------------------------------------------------------------------
// Reference data in the database (ADR-0008, S-21): units and categories are company-managed.
// Forms and filters keep sending CODES (`category: 'fabric'`, `unit: 'm'`); `id` is for the settings screens.
// ---------------------------------------------------------------------------

export type UnitDimension =
    | 'length'
    | 'area'
    | 'mass'
    | 'volume'
    | 'count'
    | 'package';

export type ReferenceOption = {
    id: number;
    code: string; // immutable, [a-z0-9_]+
    name: string;
    position: number;
    archived: boolean;
};
export type UnitOption = ReferenceOption & {
    dimension: UnitDimension;
    dimension_label: string;
    factor_to_base: Decimal | null; // scale 12; null for `package` units. Display only, never do maths on it.
    is_system: boolean; // seeded units: dimension and factor are fixed, and they can't be deleted (only archived)
};
// The shared once-prop `reference` (`usePage().props.reference`): present only for signed-in users. Lists include archived
// rows (flagged `archived`), ordered by position then name.
export type ReferenceData = {
    units: UnitOption[];
    material_categories: ReferenceOption[];
    product_categories: ReferenceOption[];
    product_statuses: Option<ProductStatus>[];
    sales_periods: Option<SalesPeriod>[];
    stock_statuses: Option<StockStatus>[];
};

// Settings tables: usage_count = non-deleted materials that use the unit/category (product categories: preview products).
export type ReferenceRow = ReferenceOption & { usage_count: number };
export type UnitRow = UnitOption & { usage_count: number };
export type UnitsSettingsProps = {
    units: UnitRow[];
    dimensions: Option<UnitDimension>[];
};
export type MaterialCategoriesSettingsProps = { categories: ReferenceRow[] };
export type ProductCategoriesSettingsProps = {
    categories: (ReferenceRow & {
        suggested_size_ids: number[];
        suggests: string;
    })[]; // ids in list order; no row = [One size id]; suggests = "XS to XXXL", "One size" (SizeLine, no "Sizes")
    sizes: SizeOption[]; // every size of the workshop, list order (the toggles of Suggested sizes)
};

// Settings forms. `code` is sent on create only. `position` empty = last. System units: only name and position change.
export type UnitFormData = {
    code: string;
    name: string;
    dimension: UnitDimension | '';
    factor_to_base: string; // decimal string; empty for `package`
    position: string;
};
export type ReferenceFormData = {
    code: string;
    name: string;
    position: string;
};

// Colours (INV-1, ADR-0018): a list per workshop, never removed.
/** One colour of the workshop's list (INV-1). */
export type Colour = {
    id: number;
    code: string; // 2 to 4 of A-Z 0-9, unique in the workshop, never changes (INV-2 builds variant SKUs from it)
    name: string; // at most 32 characters, unique in the workshop ignoring capitals
    swatch: string; // '#RRGGBB', capitals
};
export type ColourRow = Colour & { position: number; usage_count: number }; // non-deleted products with the colour, any status
export type ColoursSettingsProps = { colours: ColourRow[] }; // list order: position, then name, then id
export type SizeOption = Size & { one_size: boolean }; // the workshop's list: position, then id
export type SizeRow = SizeOption & { position: number; usage_count: number }; // usage_count: non-deleted products with the size, any status
export type SizesSettingsProps = { sizes: SizeRow[] }; // list order: position, then id
export type ColourFormData = {
    code: string;
    name: string;
    swatch: string;
    position: string;
}; // code on create only; '' = last

// Production for the shelf (INV-5, ADR-0023): the workshop's phases, batches and Progress.
/** A phase of the path: 'cutting' is In cutting (no row), a number is one of the workshop's own phases. */
export type PhaseRef = 'cutting' | number;
/** One of the workshop's own phases on Settings › Production phases (INV-5-b), in path order. */
export type ProductionPhase = {
    id: number;
    name: string; // at most 24 characters, unique in the workshop ignoring capitals
    position: number; // 1…6
    units: number; // what its batches in production hold now ("Holds 15 units" / "Empty")
    refusal: string | null; // "Sewing holds 15 units, so it can't be moved or removed. Move them on or back first."; null when empty
};
export type ProductionPhasesProps = { phases: ProductionPhase[] };
export type ProductionPhaseFormData = { name: string };

/** `GET progress.products.line`: the Start batch window's grid of one product, with its shelf ("Shelf 2") and "Can produce now 112". */
export type StartBatchLine = RestockLine & {
    can_produce: number | null; // null when the product has no composition; the guaranteed figure of a product that varies by colour and size
    bottleneck: string | null; // the material that stops it
};
/** `GET orders.lines.production.show` (INV-42-g): the Start batch window opened from an order line, its grid pre-filled with the shortfall. */
export type OrderBatchFill = StartBatchLine & {
    fill: Record<number, Record<number, string>>; // colour id → size id → the line's shortfall ('' at 0 or without a line row), the grid's typed values
    total: number; // the line's short_total: the caption's number (39 in the card)
    startable: boolean; // false → "Nothing to start" (covered, nothing to deliver, before sizes or a deleted product)
};
/** One short colour and size of an order line in the Start one product window (INV-42-h): "Indigo M · 15 short". */
export type OrderPieceOption = {
    colour: Colour;
    size: Size; // the One size row for a One size product
    short: number; // max(0, To deliver − the shelf now), the g rule
    label: string; // "Indigo M · 15 short", "Camel · 8 short" (a One size row is its colour alone)
};
/** `GET orders.lines.production.piece.show` (INV-42-h): the Start one product window's short rows and the selected variant's 1-unit materials. */
export type OrderPieceStart = {
    options: OrderPieceOption[]; // every short row of the line, in its colour then size order; [] when it can't start
    selected: OrderPieceOption | null; // the first, or the pair asked when it is a short row; null when it can't start
    can_start: boolean; // the g line can_start; false → "Nothing to make"
    one_size: boolean;
    units: 1; // "Materials for 1 unit"
    rows: MaterialMoveRow[]; // by material name; `quantity` is "Taken", `short_by` only when stock is short; [] when nothing is selected
    has_composition: boolean; // false → "This product has no composition: no material is taken out of stock."; false when nothing is selected
    short_message: string | null; // the plan's refusal: "You can't start it now: … runs short. Restock it first."; null when allowed or no composition
};
/** Flash `piece_started` after Start one product: "P-0007 started" · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." */
export type PieceStarted = {
    id: number;
    number: string; // "P-0007"
    product: { id: number; name: string };
    variant: string; // "Indigo M", "Camel"
    units: number; // 1
};
/** `GET progress.products.materials` (`?units[colourId][sizeId]=n`, only the fields above 0): "Materials for 16 units" (Material · Taken · In stock · After). */
export type StartBatchPreview = {
    units: number;
    rows: MaterialMoveRow[]; // by material name; `quantity` is "Taken", `short_by` only when stock is short
    has_composition: boolean; // false: nothing is taken
    max_cuttable: number | null; // null also for a mixed grid (several colours and sizes of a product with a By colour and size line)
    // only when the stock is short, the same text as the refusal under `units`:
    //   "Not enough stock to cut 20 units. You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer."
    //   mixed grid: "Short on Denim 12oz Black and Metal shank button 17mm. Restock them first, or lower the units."
    short_message: string | null;
};
/** Flash `batches_started` after Start batch: "2 batches started" · "16 units of Denim Jacket started. …" and the tickets' lines. */
export type BatchesStarted = {
    product: string;
    units: number;
    batches: {
        id: number; // INV-15: for "Print 2 tickets"
        number: string;
        colour: string;
        size: string | null;
        units: number;
    }[]; // size null for a "One size" product
    // INV-17: null unless "Also print a QR code for each unit" was ticked; then one line per batch ("B-0156-01 to B-0156-06"), `count` the labels
    unit_labels: {
        count: number;
        lines: {
            batch_id: number;
            codes: string;
            colour: string;
            size: string | null;
        }[];
    } | null;
};
/** `POST progress.batches.store`. Errors: `product_id`, `units` (changed, nothing typed, short stock), `units.{colour}.{size}`, `unit_labels` (over 200 units). */
export type StartBatchFormData = {
    product_id: number | null;
    units: Record<number, Record<number, string>>; // colour id → size id → typed ('' = 0)
    unit_labels?: boolean; // INV-17: the tick, off when missing
};
/** `GET progress.batches.unit-codes.show` (INV-17-b): the "Print unit codes" window's facts and blue note, all written by the server. */
export type UnitCodesPreview = {
    number: string; // "B-0147"
    line: string; // "Denim Jacket · Indigo S · in Sewing: 7 units"
    units: number;
    coded: number; // units with a code
    note: string; // the case sentence: none, all or some coded
    total: string; // "Total 7 labels · Unit label A4 sheet, 24 labels (3 × 8)"
    limit: number; // labels printed at a time (100)
};
/** `POST progress.batches.unit-codes.store`. Errors: `range`, `moved`. Flash `unit_labels`: `{ batch, from, to }` (the labels to open). */
export type MakeUnitCodesFormData = {
    from: number | null;
    to: number | null;
};

/** `GET progress.batches.undo-preview`: what Undo batch gives back ("7.92 m Denim 12oz Indigo, 32 pc …"), by material name. */
export type UndoBatchPreview = {
    rows: MaterialMoveRow[]; // `quantity` is what comes back; `not_returned` for a material deleted or whose unit changed
    nothing_taken: boolean; // a product with no composition: nothing comes back
    unit_codes: number; // coded units on the batch; 0 = no warning ("Its 4 unit codes stop working. …")
};
/** `GET progress.batches.moving?units=n`: the Move window's line under "How many units?" (INV-17-c, AC-5). */
export type MovingUnits = {
    codes: string | null; // "B-0147-01 to B-0147-04, and 1 unit without a code" (window: "Moves the lowest unit numbers: …."); null = no coded unit, or n not a whole number in range
};
/** `POST progress.batches.moves.store`. Errors: `units`, `moved` ("These units have moved on since you opened this page."). */
export type MoveBatchFormData = {
    from_phase: PhaseRef;
    to_phase: PhaseRef;
    units: string;
};
/** `POST progress.batches.stock`. Errors: `units` (limit, deleted product, over 1,000,000 on the shelf), `moved`. */
export type PutInStockFormData = { from_phase: PhaseRef; units: string };

/** One step of the path: In cutting, then the workshop's phases in order. Put in stock ends it and is not a step. */
export type ProgressStep = { phase: PhaseRef; name: string };
/** A phase tile: the units in production in that step, with the filters ("Sewing 15 units"). */
export type ProgressTile = ProgressStep & { units: number };
/** Kept in the page address: `?phase=cutting|<id>&product=<id>&colour=<id>`. */
export type ProgressFilters = {
    phase: PhaseRef | null;
    product: number | null;
    colour: number | null;
};
/**
 * One row of a product's table "Denim Jacket by phase". `size` null is a colour's subtotal row (no shelf figure); a size row is
 * indented under its colour. A "One size" product has one row per colour, with its size set and its shelf.
 */
export type ProgressRow = {
    colour: Colour;
    size: Size | null;
    by_phase: number[]; // in path order (In cutting first)
    in_production: number; // the row's total
    on_shelf: number | null; // "On the shelf now" (0 = the amber "Out"); null on a colour's subtotal row
};
/** A product's card on "All phases": "21 units in 6 batches" and its table. */
export type ProgressProductCard = {
    product: RestockProductRef;
    units: number;
    batches: number;
    pieces: number; // the piece records of the product in production (INV-42); `units` includes their units
    one_size: boolean;
    rows: ProgressRow[]; // colours in list order, sizes in size order; only what is in production
    total: { by_phase: number[]; in_production: number };
};
/** The batch of a start already in a step: the join target of a move there (INV-31). */
export type BatchJoin = { number: string; units: number }; // "B-0153", 3
/** One row of a phase's table (a batch, or a piece): "26 Oct 2026" · "4 days" · B-0146 · … */
export type ProgressBatch = {
    id: number;
    number: string; // "B-0146"; "P-0007" for a piece
    piece: boolean; // true: a piece (INV-42): one unit, no split, start line or unit codes; joins both null
    product: RestockProductRef; // deleted: "Denim Jacket (deleted)", no link, no Put in stock
    colour: Colour;
    size: Size;
    one_size: boolean;
    units: number;
    since: string; // 'YYYY-MM-DD': the day it got to this phase (In cutting: the day it started)
    since_days: number; // 0 = "today", 1 = "1 day", 4 = "4 days"
    on_shelf: number; // its colour and size on the shelf now (for "Indigo M goes from 0 to 4")
    split_from: string | null; // "B-0147": the batch it was split from; null when it wasn't
    start_line: string | null; // "Sewing 6 · Finishing 2 · In stock 1 of 9 started"; null when every unit of its start is in one step and none is in stock
    unit_codes: { coded: number; units: number } | null; // "Unit codes: 4 of 7"; null when no unit of the batch has a code (INV-17)
    joins: { forward: BatchJoin | null; back: BatchJoin | null }; // the batch of its start in the next / previous step (forward null at the last phase; back null In cutting)
};
/** `?phase=`: the heading "15 units · 3 batches · 2 products · oldest since 26 Oct 2026" and the table "In Sewing". */
export type ProgressPhaseView = {
    phase: ProgressStep;
    previous: ProgressStep | null; // "From In cutting."; null for In cutting; the target of "Move back to …"
    next: ProgressStep | null; // "Next: Finishing."; null = the last step: its forward button is "Put in stock"
    units: number;
    batch_count: number;
    piece_count: number; // the pieces in the phase (records, not units)
    product_count: number;
    oldest_since: string | null;
    batches: Paginated<ProgressBatch>; // oldest first, 25 a page
};
export type ProgressIndexProps = {
    path: ProgressStep[];
    tiles: ProgressTile[];
    all_units: number; // the All phases tile, with the filters
    total_units: number; // without filters: "Showing Indigo · 23 of 26 units"
    filters: ProgressFilters;
    product_filter: RestockProductRef | null;
    colours: Colour[]; // the Colour filter, list order
    has_batches: boolean; // false: "Nothing in production"
    products: Paginated<ProgressProductCard> | null; // All phases (no `phase`), A → Z, 10 a page
    phase_view: ProgressPhaseView | null; // with `phase`
};

// Work tickets and scanning (INV-15, ADR-0024).
/** A ticket's QR code: one SVG path of its dark modules, drawn in `viewBox="0 0 size size"` (the 4-module margin included). */
export type TicketQr = { size: number; path: string };
/** `GET progress.tickets` (`?batches[]=…`): one work ticket. No client, no phone number and no price. */
export type WorkTicket = {
    id: number;
    number: string; // "B-0147"
    product: string;
    variant: string; // "Indigo · S"; "Camel" for a "One size" product
    units: number; // what the batch holds now
    started_on: string; // 'YYYY-MM-DD'
    sku: string; // "PRD-JKT-001-IND-S"
    split_from: string | null; // "B-0149"
    path: string[]; // the phases as they are now, then "Put in stock"
    current: number; // the index in `path` of the batch's step, ticked
    printed_on: string; // 'YYYY-MM-DD', today
    qr: TicketQr;
};
/** How tickets print (Settings › Labels): an A4 sheet of 8 (2 × 4) or one per 100 × 60 mm label. */
export type TicketSize = 'a4_8' | 'label_100x60';
export type PrintTicketsProps = { tickets: WorkTicket[]; size: TicketSize };
/** How unit labels print (Settings › Labels, INV-17): an A4 sheet of 24 (3 × 8) or one per 50 × 30 mm label. */
export type UnitLabelSize = 'a4_24' | 'label_50x30';
/** `GET progress.unit-labels`: one unit label. No price, client, phone or barcode; the unit's secret is only inside the QR link. */
export type UnitLabel = {
    code: string; // "B-0157-03"
    product: string;
    variant: string; // "Indigo · L"; "Camel" for a "One size" product
    qr: TicketQr;
};
/** `GET progress.unit-labels` (`?batches[]=…`, or `?batch=&from=&to=`): the labels in code order, batch by batch. */
export type PrintUnitLabelsProps = { labels: UnitLabel[]; size: UnitLabelSize };
/** One step of the scan confirm's path: "In cutting ✓ · Sewing (now) · **Finishing** · Put in stock". */
export type ScanPathStep = {
    name: string;
    state: 'done' | 'now' | 'next' | 'later';
};
/**
 * What a scan found: the confirm of the batch's next step (`kind: 'batch'`, a ticket) or of one unit of a batch (`kind: 'unit'`, INV-17).
 * For a unit `number` is the batch it is in now, `units` is 1 and `unit.code` its label "B-0147-03" (never the secret).
 */
export type ScanConfirm = {
    kind: 'batch' | 'unit';
    unit: { id: number; code: string } | null;
    note: string | null; // a unit: where it goes; a ticket: "3 units of this start are already ahead (B-0155)." (server-written)
    batch_id: number;
    number: string;
    units: number;
    product: string;
    variant: string; // "Indigo · S"
    started_on: string; // 'YYYY-MM-DD'
    path: ScanPathStep[];
    from: PhaseRef;
    to: PhaseRef | 'stock'; // 'stock' at the last phase: Put in stock
    to_name: string; // "Finishing" | "Put in stock"
    shelf: { now: number; after: number } | null; // only when to = 'stock': "Indigo M goes from 0 to 4"
    warning: string | null; // "B-0147 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock."
};
/** `GET scan.lookup` (`?q=`): a confirm, or the reason nothing can move. */
export type ScanLookupResult =
    | { confirm: ScanConfirm; refusal: null }
    | { confirm: null; refusal: string };
/** "Your scans today": batch or unit code, product, "→ Finishing", the units moved ("1 unit", "5 units"), the time (ISO). */
export type ScanToday = {
    number: string; // a unit scan's line shows the unit code ("B-0147-04"), a batch's its number
    product: string;
    to: string;
    units: number;
    at: string;
};
/** `GET scan.index` and `GET scan.ticket` (a ticket's QR link opens the page with its confirm or refusal). */
export type ScanIndexProps = {
    scans_today?: { count: number; lines: ScanToday[] } | null; // deferred, rescued prop (INV-17-i): count = every scan of today, lines = the newest 500; null and listed in rescuedProps when it couldn't load
    confirm: ScanConfirm | null;
    refusal: string | null;
    scanned: string | null; // INV-34: the code the link opened ("B-0147-04" for scan.unit, "B-0147" for scan.ticket), also when it can't move (a refusal); null on scan.index and for a code not found
};
/** `POST scan.batches.store`: what the confirm showed; `fast` when the device moves it at once (INV-34). Errors: `moved`, `phases`, `units` (the shelf limit), `recent`. */
export type ScanBatchFormData = {
    from: PhaseRef;
    to: PhaseRef | 'stock';
    units: number;
    fast: boolean;
};
/** `POST scan.units.store` (INV-17-i): what the unit's confirm showed; `fast` when the device moves it at once. Errors: `moved`, `phases`, `recent`. */
export type ScanUnitFormData = {
    from: PhaseRef;
    to: PhaseRef | 'stock';
    fast: boolean;
};
/** The `scan_result` flash of a fast scan, of a unit or a ticket: the result card under the field (written by the server). */
export type ScanResult = {
    subject: 'unit' | 'batch'; // INV-34: "Wrong unit?" or "Wrong batch?"
    kind: 'moved' | 'stocked';
    code: string; // the unit code "B-0147-04", or the scanned batch's number "B-0147" (also when its units joined B-0155)
    title: string; // "B-0147-04 moved to Finishing" | "B-0147 put in stock"
    line: string; // "1 unit · Denim Jacket · Indigo · S · joined batch B-0155 (now 4 units)" | "7 units · Denim Jacket · Indigo · S"
    phase: PhaseRef | null; // the step moved to ("Move it back on Progress › Finishing"); null when put in stock
    restock_id: number | null; // "See the restock"
    at: string; // ISO time
};
/** `GET settings.labels.edit`: Settings › Labels (INV-15-g; INV-9 adds its label settings). */
export type LabelSettingsProps = {
    ticket_size: TicketSize;
    ticket_sizes: { value: TicketSize; label: string }[];
    unit_label_size: UnitLabelSize; // INV-17
    unit_label_sizes: { value: UnitLabelSize; label: string }[];
};

/** The look of the public TV board (INV-27): `App\Enums\TvLook`; the link stores it, INV-40 renders it. */
export type TvLook = 'light' | 'dark' | 'follow';

/** `TvLinkResource` (INV-27-c): the workshop's one link, exactly what the Open on TV dialog reads. */
export type TvLink = {
    active: boolean;
    url: string | null; // full public address; null dead and when an APP_KEY rotation makes it unreadable
    look: TvLook;
    issued_at: string; // ISO-8601
    created_by: string | null; // name; null once the account is deleted
    revoked_at: string | null; // ISO-8601
    revoked_by: string | null; // name
    version: number;
};

/** `GET progress.tv-link.show` (INV-27-c): the current link, or null when the workshop has none. */
export type TvLinkResponse = { link: TvLink | null };
/** `POST/PATCH/DELETE progress.tv-link` (INV-27-c): the created, re-looked or switched-off link. */
export type TvLinkSaved = { link: TvLink };

export type TvLinkStoreData = { look: TvLook; version?: number }; // POST: version when a row already exists (rotate)
export type TvLinkLookData = { look: TvLook; version: number }; // PATCH look
export type TvLinkDestroyData = { version: number }; // DELETE

/** `GET tv/{token}` (INV-27, INV-40-b): the public TV shell's props; `data_url` is the board's JSON address, active only. */
export type TvBoardPageProps = {
    state: 'active' | 'dead';
    token: string | null;
    look: TvLook;
    data_url: string | null; // active only: the board's JSON address
};

/** `GET tv/{token}/data` (INV-40-b): the whole live board, computed on the server; no clock, no workshop name. */
export type TvBoardData = {
    look: TvLook; // the link's look now; the page re-applies it on every answer
    production: {
        units: number; // 26, pieces included
        batches: number; // 7: batches only
        pieces: number; // 0: the piece records in production (INV-42); units and products include them
        products: number; // 2, pieces included
        oldest_since: string | null; // 'YYYY-MM-DD', null with no record
        put_in_stock_today: number; // 38
    };
    steps: {
        ref: 'cutting' | number; // the path step, a stable key
        name: string; // "In cutting"
        units: number; // 7
        batches: number; // 3: batches only, all of them, not only the cards sent
        pieces: number; // 0: the piece records in the step
        more: number; // records left out, 0 at the cap (3, or 2 at 4 steps until compact)
        cards: {
            number: string; // "B-0150"; "P-0007" for a piece
            piece: boolean; // true: a piece (INV-42): one unit, its P number
            product: {
                name: string;
                deleted: boolean;
                photo_url: string | null;
            };
            colour: { name: string; swatch: string };
            size: { label: string }; // "M", "38", "One size"
            one_size: boolean;
            units: number; // 4
            since_days: number; // 0 = today, 5 = "5 days"
            just: 'moved' | 'started' | null; // the 2-minute pill
        }[]; // oldest first, at most 3 (2 at 4 steps until compact)
    }[]; // the whole path, empty steps included, In cutting first
    compact: boolean; // any step holds more than 5 records: 1–4 compact; 5–7 narrow
    narrow: boolean; // 5 to 7 steps: narrower columns, at most 3 cards, no photo
    orders: {
        new: {
            count: number; // every order in the window
            units: number; // every unit still to deliver in it
            cards: {
                client: string;
                city: string | null; // her own city, never the delivery city
                units: number;
                products: {
                    name: string;
                    deleted: boolean;
                    one_size: boolean;
                    colours: {
                        name: string;
                        units: number;
                        sizes: { label: string; units: number }[];
                    }[];
                }[]; // at most 4, in the order entered; sizes is [] for One size
                more_products: number;
                ordered_label: string; // "28 Oct" or "today"
                recorded_label: string; // "today 14:31", "yesterday 14:31", "28 Oct 14:31"
                waiting_days: number; // 0 = no waiting part
                just_arrived: boolean; // recorded within 2 minutes (inclusive)
                shelf: { covered: number; ordered: number }; // "all 3", "1 of 2", "none"
            }[]; // at most 3, newest first
            more: number;
        };
        waiting: {
            count: number; // every older order
            lines: {
                client: string;
                city: string | null;
                units: number;
                waiting_days: number;
            }[]; // at most 3, oldest first
            more: number;
        };
    };
};
