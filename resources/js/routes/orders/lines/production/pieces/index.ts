import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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
const pieces = {
    store: Object.assign(store, store),
}

export default pieces