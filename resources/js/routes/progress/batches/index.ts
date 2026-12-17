import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import moves from './moves'
import unitCodes from './unit-codes'
/**
* @see \App\Http\Controllers\ProductionBatchController::store
 * @see app/Http/Controllers/ProductionBatchController.php:19
 * @route '/progress/batches'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/progress/batches',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionBatchController::store
 * @see app/Http/Controllers/ProductionBatchController.php:19
 * @route '/progress/batches'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchController::store
 * @see app/Http/Controllers/ProductionBatchController.php:19
 * @route '/progress/batches'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionBatchController::store
 * @see app/Http/Controllers/ProductionBatchController.php:19
 * @route '/progress/batches'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchController::store
 * @see app/Http/Controllers/ProductionBatchController.php:19
 * @route '/progress/batches'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
export const moving = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: moving.url(args, options),
    method: 'get',
})

moving.definition = {
    methods: ["get","head"],
    url: '/progress/batches/{batch}/moving',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
moving.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { batch: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { batch: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    batch: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        batch: typeof args.batch === 'object'
                ? args.batch.id
                : args.batch,
                }

    return moving.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
moving.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: moving.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
moving.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: moving.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
    const movingForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: moving.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
        movingForm.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: moving.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionBatchMovingController::moving
 * @see app/Http/Controllers/ProductionBatchMovingController.php:20
 * @route '/progress/batches/{batch}/moving'
 */
        movingForm.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: moving.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    moving.form = movingForm
/**
* @see \App\Http\Controllers\ProductionBatchStockController::stock
 * @see app/Http/Controllers/ProductionBatchStockController.php:21
 * @route '/progress/batches/{batch}/stock'
 */
export const stock = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stock.url(args, options),
    method: 'post',
})

stock.definition = {
    methods: ["post"],
    url: '/progress/batches/{batch}/stock',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionBatchStockController::stock
 * @see app/Http/Controllers/ProductionBatchStockController.php:21
 * @route '/progress/batches/{batch}/stock'
 */
stock.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { batch: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { batch: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    batch: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        batch: typeof args.batch === 'object'
                ? args.batch.id
                : args.batch,
                }

    return stock.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchStockController::stock
 * @see app/Http/Controllers/ProductionBatchStockController.php:21
 * @route '/progress/batches/{batch}/stock'
 */
stock.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stock.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionBatchStockController::stock
 * @see app/Http/Controllers/ProductionBatchStockController.php:21
 * @route '/progress/batches/{batch}/stock'
 */
    const stockForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: stock.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchStockController::stock
 * @see app/Http/Controllers/ProductionBatchStockController.php:21
 * @route '/progress/batches/{batch}/stock'
 */
        stockForm.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: stock.url(args, options),
            method: 'post',
        })
    
    stock.form = stockForm
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
export const undoPreview = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: undoPreview.url(args, options),
    method: 'get',
})

undoPreview.definition = {
    methods: ["get","head"],
    url: '/progress/batches/{batch}/undo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
undoPreview.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { batch: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { batch: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    batch: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        batch: typeof args.batch === 'object'
                ? args.batch.id
                : args.batch,
                }

    return undoPreview.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
undoPreview.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: undoPreview.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
undoPreview.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: undoPreview.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
    const undoPreviewForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: undoPreview.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
        undoPreviewForm.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: undoPreview.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::undoPreview
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
        undoPreviewForm.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: undoPreview.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    undoPreview.form = undoPreviewForm
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undo
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
export const undo = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: undo.url(args, options),
    method: 'post',
})

undo.definition = {
    methods: ["post"],
    url: '/progress/batches/{batch}/undo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undo
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
undo.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { batch: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { batch: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    batch: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        batch: typeof args.batch === 'object'
                ? args.batch.id
                : args.batch,
                }

    return undo.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::undo
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
undo.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: undo.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionBatchUndoController::undo
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
    const undoForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: undo.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::undo
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
        undoForm.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: undo.url(args, options),
            method: 'post',
        })
    
    undo.form = undoForm
const batches = {
    store: Object.assign(store, store),
moves: Object.assign(moves, moves),
moving: Object.assign(moving, moving),
stock: Object.assign(stock, stock),
undoPreview: Object.assign(undoPreview, undoPreview),
undo: Object.assign(undo, undo),
unitCodes: Object.assign(unitCodes, unitCodes),
}

export default batches