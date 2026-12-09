/**
 * Typed fixtures shared by page tests. Decimals are strings, exactly as the
 * API Resources send them.
 */
import type {
    Colour,
    Material,
    MaterialFilters,
    MaterialRef,
    MaterialUsage,
    Option,
    OrderLine,
    OrderLineSizeMode,
    OrderProduct,
    OrderProgress,
    OrderStatus,
    OrderTracker,
    OrderStockProduct,
    Paginated,
    Size,
    StockMovement,
    TrackerCounts,
    TrackerLine,
    TrackerRow,
} from '@/types/domain';

/** The installation's three size lists (S-58), with fixed size ids shared by every test. */
export const sizeIds = {
    S: 1,
    M: 2,
    L: 3,
    XL: 4,
    oneSize: 16, // 36 … 46 are ids 5 … 15
} as const;

const size = (id: number, label: string): Size => ({ id, label });

/** The first default colour of every workshop (INV-1): order lines recorded before INV-13 hold it (INV-13-a). */
export const white: Colour = {
    id: 1,
    code: 'WHT',
    name: 'White',
    swatch: '#FFFFFF',
};
export const indigo: Colour = {
    id: 10,
    code: 'IND',
    name: 'Indigo',
    swatch: '#3E4C7E',
};
export const black: Colour = {
    id: 8,
    code: 'BLK',
    name: 'Black',
    swatch: '#1F1F23',
};

export const sizeLists: Record<
    string,
    { code: string; name: string; sizes: Size[] }
> = {
    s_to_xl: {
        code: 's_to_xl',
        name: 'S, M, L, XL',
        sizes: [
            size(sizeIds.S, 'S'),
            size(sizeIds.M, 'M'),
            size(sizeIds.L, 'L'),
            size(sizeIds.XL, 'XL'),
        ],
    },
    eu_36_to_46: {
        code: 'eu_36_to_46',
        name: '36 to 46',
        sizes: Array.from({ length: 11 }, (_, i) =>
            size(5 + i, String(36 + i)),
        ),
    },
    one_size: {
        code: 'one_size',
        name: 'One size',
        sizes: [size(sizeIds.oneSize, 'One size')],
    },
};

export const lightWash: Colour = {
    id: 11,
    code: 'LWH',
    name: 'Light wash',
    swatch: '#9DB3D1',
};

/**
 * A product as "Search products" and the order's grid show it (INV-13): the card's shelf, S · M · L · XL per colour, in list order.
 * `stock` is [colour, units per size][]; the totals are added up here as the server would send them.
 */
export function stockProduct(
    id: number,
    name: string,
    sku: string,
    stock: [Colour, number[]][],
    oneSize = false,
    sellingPrice: string | null = null,
): OrderStockProduct {
    const sizes = oneSize ? sizeLists.one_size.sizes : sizeLists.s_to_xl.sizes;
    const colours = stock.map(([colour, units]) => ({
        colour,
        units: units.reduce((sum, count) => sum + count, 0),
        sizes: (oneSize
            ? [units.reduce((sum, count) => sum + count, 0)]
            : units
        ).map((count, index) => ({ size: sizes[index], units: count })),
    }));

    return {
        product: {
            id,
            name,
            sku,
            status: 'active',
            deleted: false,
            photo_url: null,
            selling_price: sellingPrice,
        },
        sizes,
        one_size: oneSize,
        stock: {
            units: colours.reduce((sum, entry) => sum + entry.units, 0),
            sizes: sizes.map((size, index) => ({
                size,
                units: colours.reduce(
                    (sum, entry) => sum + (entry.sizes[index]?.units ?? 0),
                    0,
                ),
            })),
            colours,
        },
    };
}

/** The card's Denim Jacket: Black 1 · 0 · 2 · 1, Indigo 2 · 0 · 3 · 1, Light wash nothing: In stock 10 units. */
export const jacketStock = stockProduct(1, 'Denim Jacket', 'PRD-JKT-001', [
    [black, [1, 0, 2, 1]],
    [indigo, [2, 0, 3, 1]],
    [lightWash, [0, 0, 0, 0]],
]);

/** The card's Denim Jeans 5-pocket: Indigo 0 · 5 · 2 · 0, Black 1 · 2 · 0 · 0. */
export const jeansStock = stockProduct(
    5,
    'Denim Jeans 5-pocket',
    'PRD-JNS-005',
    [
        [indigo, [0, 5, 2, 0]],
        [black, [1, 2, 0, 0]],
    ],
);

/** A "One size" product in Camel (4 on the shelf). */
export const toteStock = stockProduct(
    4,
    'Leather Tote',
    'PRD-TOT-004',
    [[{ id: 4, code: 'CAM', name: 'Camel', swatch: '#B98A57' }, [4]]],
    true,
);

/** An order product as the order forms offer it (S-60): Apparel products use the S to XL list. */
export function formProduct(
    product: OrderProduct,
    size_list_code = 's_to_xl',
): OrderProduct & { size_list_code: string } {
    return { ...product, size_list_code };
}

type LineFigures = Omit<OrderLine, 'size_mode' | 'sizes' | 'unit_price'> & {
    unit_price?: string | null;
};

/**
 * Completes an order line with its sizes. Any mode but 'by_size' gets one "One size" row equal to the line, so a
 * line built before sizes keeps its meaning. INV-39: a line without a price reads null (No price).
 */
export function withOneSize(
    line: LineFigures,
    size_mode: Exclude<OrderLineSizeMode, 'by_size'> = 'before_sizes',
): OrderLine {
    return {
        ...line,
        unit_price: line.unit_price ?? null,
        size_mode,
        sizes: [
            {
                colour: white,
                size: size(sizeIds.oneSize, 'One size'),
                quantity: line.quantity,
                to_deliver: line.to_deliver,
                delivered: line.delivered,
                cancelled: line.cancelled,
            },
        ],
    };
}

/**
 * The thirteen order statuses in the human's order, exactly as `OrderStatus::options()` sends them (INV-32): the forms' field and the
 * list's picker (INV-32-g) read this one fixture.
 */
export const orderStatusOptions: Option<OrderStatus>[] = [
    { value: 'confirme', label: 'Confirmé' },
    { value: 'nrp', label: 'Nrp' },
    { value: 'realisation', label: 'Réalisation' },
    { value: 'pickup', label: 'Pickup' },
    { value: 'en_cours_de_livraison', label: 'En cours de livraison' },
    { value: 'annuler', label: 'Annuler' },
    { value: 'echange', label: 'Échange' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'numero_incorrecte', label: 'Numéro incorrecte' },
    { value: 'reportee', label: 'Reportée' },
    { value: 'achat_tissu', label: 'Achat tissu' },
    { value: 'disponible_en_stock', label: 'Disponible en stock' },
    { value: 'remboursement', label: 'Remboursement' },
];

/** A Denim Jacket line counted by size: S 10 · M 20 · L 15 · XL 5 = 50 units, nothing delivered. */
export const sizedJacketLine: OrderLine = {
    id: 80,
    product: {
        id: 1,
        sku: 'PRD-JKT-001',
        name: 'Denim Jacket',
        status: 'active',
        deleted: false,
    },
    quantity: 50,
    unit_price: null,
    to_deliver: 50,
    delivered: 0,
    cancelled: 0,
    size_mode: 'by_size',
    sizes: [
        [sizeIds.S, 'S', 10],
        [sizeIds.M, 'M', 20],
        [sizeIds.L, 'L', 15],
        [sizeIds.XL, 'XL', 5],
    ].map(([id, label, quantity]) => ({
        colour: white,
        size: size(Number(id), String(label)),
        quantity: Number(quantity),
        to_deliver: Number(quantity),
        delivered: 0,
        cancelled: 0,
    })),
    status: 'not_started',
    status_label: 'Not started',
};

export const denim: Material = {
    id: 1,
    sku: 'FAB-001',
    name: 'Denim 12oz Indigo',
    category: 'fabric',
    category_label: 'Fabric',
    unit: 'm',
    unit_label: 'Metre (m)',
    unit_cost: '8.5000',
    quantity_on_hand: '250.0000',
    reorder_level: '50.0000',
    stock_value: '2125.0000',
    stock_status: 'in_stock',
    stock_mode: 'single',
    cost_mode: 'same',
    colours: [],
    unit_cost_range: null,
    stock_callout: null,
    colours_restock_summary: null,
    restock_colours: null,
    supplier_name: 'Tessuti Rossi',
    supplier_reference: 'TR-4471',
    color: 'Indigo',
    composition: '100% cotton',
    notes: 'First line\nSecond line',
    photo_url: null,
    used_in_count: 0,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
};

export const thread: Material = {
    ...denim,
    id: 2,
    sku: 'THR-001',
    name: 'Polyester thread',
    category: 'thread',
    category_label: 'Thread',
    unit_cost: '0.0040',
    quantity_on_hand: '0.0000',
    reorder_level: null,
    stock_value: '0.0000',
    stock_status: 'out',
    stock_mode: 'single',
    cost_mode: 'same',
    colours: [],
    supplier_name: null,
    supplier_reference: null,
    color: null,
    composition: null,
    notes: null,
};

/**
 * The preview fixture's metal shank button (docs/plans/phase-2-ui-first-preview.md):
 * 900 pc, reorder at 1,000 pc, so Low stock, used in 3 products. Its usage and
 * history below are the plan's values.
 */
export const button: Material = {
    id: 3,
    sku: 'MAT-BTN-017',
    name: 'Metal shank button 17mm',
    category: 'fastener',
    category_label: 'Fastener',
    unit: 'pc',
    unit_label: 'Piece (pc)',
    unit_cost: '0.3500',
    quantity_on_hand: '900.0000',
    reorder_level: '1000.0000',
    stock_value: '315.0000',
    stock_status: 'low',
    stock_mode: 'single',
    cost_mode: 'same',
    colours: [],
    unit_cost_range: null,
    stock_callout: null,
    colours_restock_summary: null,
    restock_colours: null,
    supplier_name: 'Northgate Trims',
    supplier_reference: 'NT-17-SHK-AB',
    color: 'Antique brass',
    composition: 'Zinc alloy',
    notes: 'Hammer-on shank. Needs the tack-button press.',
    photo_url: '/mock/photos/mat-btn-017.svg',
    used_in_count: 3,
    created_at: '2026-09-01T00:00:00Z',
    updated_at: '2026-10-02T09:00:00Z',
};

const buttonRef: MaterialRef = {
    id: 3,
    sku: 'MAT-BTN-017',
    name: 'Metal shank button 17mm',
    unit: 'pc',
};

const denimRef: MaterialRef = {
    id: 1,
    sku: 'MAT-DEN-012',
    name: 'Denim 12oz Indigo',
    unit: 'm',
};

const canvasRef: MaterialRef = {
    id: 4,
    sku: 'MAT-CAN-010',
    name: 'Cotton canvas 10oz Natural',
    unit: 'm',
};

const threadRef: MaterialRef = {
    id: 5,
    sku: 'MAT-THR-PES',
    name: 'Polyester thread',
    unit: 'm',
};

/** Button usage, bottleneck rows first, then by product name. */
export const buttonUsage: MaterialUsage[] = [
    {
        product: {
            id: 1,
            sku: 'PRD-JKT-001',
            name: 'Denim Jacket',
            photo_url: '/mock/photos/prd-jkt-001.svg',
            status: 'active',
            status_label: 'Active',
        },
        effective_quantity: '8.0000',
        units_covered: { min: 112, max: 112 },
        max_producible: 112,
        bottleneck: buttonRef,
        is_bottleneck: true,
        product_varies: false,
        next_limit: { material: denimRef, max_producible: 126 },
        by_colour: null,
        bottleneck_colour: null,
        limit_colour: null,
    },
    {
        product: {
            id: 6,
            sku: 'PRD-JKT-006',
            name: 'Canvas Chore Jacket',
            photo_url: null,
            status: 'draft',
            status_label: 'Draft',
        },
        effective_quantity: '5.0000',
        units_covered: { min: 180, max: 180 },
        max_producible: 129,
        bottleneck: canvasRef,
        is_bottleneck: false,
        product_varies: false,
        next_limit: null,
        by_colour: null,
        bottleneck_colour: null,
        limit_colour: null,
    },
    {
        product: {
            id: 5,
            sku: 'PRD-JNS-005',
            name: 'Denim Jeans 5-pocket',
            photo_url: '/mock/photos/prd-jns-005.svg',
            status: 'active',
            status_label: 'Active',
        },
        effective_quantity: '1.0000',
        units_covered: { min: 900, max: 900 },
        max_producible: 105,
        bottleneck: threadRef,
        is_bottleneck: false,
        product_varies: false,
        next_limit: null,
        by_colour: null,
        bottleneck_colour: null,
        limit_colour: null,
    },
];

/** One stock movement of the button; the defaults are a bare entry to override. */
function movement(
    entry: Pick<StockMovement, 'id' | 'type' | 'type_label' | 'occurred_on'> &
        Partial<StockMovement>,
): StockMovement {
    return {
        material_id: 3,
        quantity: null,
        quantity_before: null,
        quantity_after: null,
        unit_price: null,
        unit_cost_before: null,
        unit_cost_after: null,
        reference: null,
        note: null,
        units: null,
        sizes: null,
        order: null,
        product_name: null,
        user_name: 'Admin',
        colour: null,
        entry_group: null,
        ...entry,
    };
}

/** The button's four history entries, newest first (the server's order). */
export const buttonHistory: StockMovement[] = [
    movement({
        id: 4,
        type: 'price_change',
        type_label: 'Price change',
        occurred_on: '2026-10-02',
        unit_cost_before: '0.3200',
        unit_cost_after: '0.3500',
    }),
    movement({
        id: 3,
        type: 'restock',
        type_label: 'Restock',
        occurred_on: '2026-10-02',
        quantity: '500.0000',
        quantity_after: '900.0000',
        unit_price: '0.3500',
        reference: 'PO-2291',
    }),
    movement({
        id: 2,
        type: 'correction',
        type_label: 'Correction',
        occurred_on: '2026-09-14',
        quantity_before: '600.0000',
        quantity_after: '400.0000',
        note: 'Stock count',
    }),
    movement({
        id: 1,
        type: 'created',
        type_label: 'Created',
        occurred_on: '2026-09-01',
        quantity: '600.0000',
        quantity_after: '600.0000',
        unit_price: '0.3200',
    }),
];

export const defaultFilters: MaterialFilters = {
    search: null,
    category: null,
    low_stock: false,
    sort: 'name',
};

/** One page of results; pass `meta` overrides for multi-page cases. */
export function paginate<T>(
    data: T[],
    meta: Partial<Paginated<T>['meta']> = {},
): Paginated<T> {
    return {
        data,
        links: { first: null, last: null, prev: null, next: null },
        meta: {
            current_page: 1,
            from: data.length > 0 ? 1 : null,
            last_page: 1,
            links: [],
            path: '/materials',
            per_page: 25,
            to: data.length > 0 ? data.length : null,
            total: data.length,
            ...meta,
        },
    };
}

/** A tracker row of the Apparel list (INV-14): `[label, to deliver, delivered, cancelled, on the shelf]`; `can_deliver` as the server sends it. */
function trackerRow([label, toDeliver, delivered, cancelled, onShelf]: [
    keyof typeof sizeIds,
    number,
    number,
    number,
    number,
]): TrackerRow {
    return {
        size: size(sizeIds[label], label),
        to_deliver: toDeliver,
        delivered,
        cancelled,
        total: toDeliver + delivered + cancelled,
        on_shelf: onShelf,
        can_deliver: Math.min(toDeliver, onShelf),
        short: Math.max(0, toDeliver - onShelf),
    };
}

function sumOf(rows: TrackerCounts[]): TrackerCounts {
    return (['to_deliver', 'delivered', 'cancelled', 'total'] as const).reduce(
        (sum, key) => ({
            ...sum,
            [key]: rows.reduce((total, row) => total + row[key], 0),
        }),
        { to_deliver: 0, delivered: 0, cancelled: 0, total: 0 },
    );
}

/** A tracker line in Indigo (INV-14). */
export function trackerLine(
    id: number,
    product: OrderProduct,
    rows: [keyof typeof sizeIds, number, number, number, number][],
    status: OrderProgress,
    status_label: string,
): TrackerLine {
    const sizes = rows.map(trackerRow);
    const shortTotal = sizes.reduce((total, row) => total + row.short, 0);

    return {
        id,
        product,
        one_size: false,
        ...sumOf(sizes),
        short_total: shortTotal,
        can_start: !product.deleted && shortTotal > 0,
        status,
        status_label,
        colours: [{ colour: indigo, ...sumOf(sizes), rows: sizes }],
    };
}

/** The INV-14 card's Boutique Lina: Jacket Indigo S 10 · M 20 · L 15 · XL 5 delivered; Jeans S 5 · M 10 · L 10 · XL 5 cancelled; the card's shelf. */
export const linaTracker: OrderTracker = (() => {
    const jacketLine = trackerLine(
        70,
        {
            id: 1,
            sku: 'PRD-JKT-001',
            name: 'Denim Jacket',
            status: 'active',
            deleted: false,
        },
        [
            ['S', 10, 0, 0, 2],
            ['M', 20, 0, 0, 0],
            ['L', 15, 0, 0, 3],
            ['XL', 0, 5, 0, 1],
        ],
        'in_progress',
        'In progress',
    );
    const jeansLine = trackerLine(
        71,
        {
            id: 5,
            sku: 'PRD-JNS-005',
            name: 'Denim Jeans 5-pocket',
            status: 'active',
            deleted: false,
        },
        [
            ['S', 5, 0, 0, 0],
            ['M', 10, 0, 0, 5],
            ['L', 10, 0, 0, 2],
            ['XL', 0, 0, 5, 0],
        ],
        'not_started',
        'Not started',
    );

    return {
        ...sumOf([jacketLine, jeansLine]),
        status: 'in_progress',
        status_label: 'In progress',
        lines: [jacketLine, jeansLine],
    };
})();
