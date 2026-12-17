import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
 */
export const show = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/progress/batches/{batch}/unit-codes',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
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
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
 */
show.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
 */
show.head = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
 */
    const showForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
 */
        showForm.get = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionUnitCodeController::show
 * @see app/Http/Controllers/ProductionUnitCodeController.php:25
 * @route '/progress/batches/{batch}/unit-codes'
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
* @see \App\Http\Controllers\ProductionUnitCodeController::store
 * @see app/Http/Controllers/ProductionUnitCodeController.php:34
 * @route '/progress/batches/{batch}/unit-codes'
 */
export const store = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/progress/batches/{batch}/unit-codes',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionUnitCodeController::store
 * @see app/Http/Controllers/ProductionUnitCodeController.php:34
 * @route '/progress/batches/{batch}/unit-codes'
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
* @see \App\Http\Controllers\ProductionUnitCodeController::store
 * @see app/Http/Controllers/ProductionUnitCodeController.php:34
 * @route '/progress/batches/{batch}/unit-codes'
 */
store.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionUnitCodeController::store
 * @see app/Http/Controllers/ProductionUnitCodeController.php:34
 * @route '/progress/batches/{batch}/unit-codes'
 */
    const storeForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionUnitCodeController::store
 * @see app/Http/Controllers/ProductionUnitCodeController.php:34
 * @route '/progress/batches/{batch}/unit-codes'
 */
        storeForm.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const unitCodes = {
    show: Object.assign(show, show),
store: Object.assign(store, store),
}

export default unitCodes