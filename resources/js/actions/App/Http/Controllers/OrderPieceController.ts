import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
export const show = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/orders/{order}/lines/{line}/production/piece',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
show.url = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    order: args[0],
                    line: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        order: typeof args.order === 'object'
                ? args.order.id
                : args.order,
                                line: typeof args.line === 'object'
                ? args.line.id
                : args.line,
                }

    return show.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace('{line}', parsedArgs.line.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
show.get = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
show.head = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
    const showForm = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
        showForm.get = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OrderPieceController::show
 * @see app/Http/Controllers/OrderPieceController.php:28
 * @route '/orders/{order}/lines/{line}/production/piece'
 */
        showForm.head = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\OrderPieceController::store
 * @see app/Http/Controllers/OrderPieceController.php:89
 * @route '/orders/{order}/lines/{line}/production/pieces'
 */
export const store = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/orders/{order}/lines/{line}/production/pieces',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OrderPieceController::store
 * @see app/Http/Controllers/OrderPieceController.php:89
 * @route '/orders/{order}/lines/{line}/production/pieces'
 */
store.url = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    order: args[0],
                    line: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        order: typeof args.order === 'object'
                ? args.order.id
                : args.order,
                                line: typeof args.line === 'object'
                ? args.line.id
                : args.line,
                }

    return store.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace('{line}', parsedArgs.line.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OrderPieceController::store
 * @see app/Http/Controllers/OrderPieceController.php:89
 * @route '/orders/{order}/lines/{line}/production/pieces'
 */
store.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OrderPieceController::store
 * @see app/Http/Controllers/OrderPieceController.php:89
 * @route '/orders/{order}/lines/{line}/production/pieces'
 */
    const storeForm = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OrderPieceController::store
 * @see app/Http/Controllers/OrderPieceController.php:89
 * @route '/orders/{order}/lines/{line}/production/pieces'
 */
        storeForm.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const OrderPieceController = { show, store }

export default OrderPieceController