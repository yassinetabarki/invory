import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
export const show = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/progress/batches/{batch}/undo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
show.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
show.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
show.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
    const showForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
        showForm.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::show
 * @see app/Http/Controllers/ProductionBatchUndoController.php:25
 * @route '/progress/batches/{batch}/undo'
 */
        showForm.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\ProductionBatchUndoController::store
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
export const store = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/progress/batches/{batch}/undo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::store
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
store.url = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{batch}', parsedArgs.batch.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionBatchUndoController::store
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
store.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionBatchUndoController::store
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
    const storeForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchUndoController::store
 * @see app/Http/Controllers/ProductionBatchUndoController.php:32
 * @route '/progress/batches/{batch}/undo'
 */
        storeForm.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const ProductionBatchUndoController = { show, store }

export default ProductionBatchUndoController