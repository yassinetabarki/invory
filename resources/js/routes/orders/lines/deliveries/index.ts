import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OrderDeliveryController::store
 * @see app/Http/Controllers/OrderDeliveryController.php:21
 * @route '/orders/{order}/lines/{line}/deliveries'
 */
export const store = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/orders/{order}/lines/{line}/deliveries',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OrderDeliveryController::store
 * @see app/Http/Controllers/OrderDeliveryController.php:21
 * @route '/orders/{order}/lines/{line}/deliveries'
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
* @see \App\Http\Controllers\OrderDeliveryController::store
 * @see app/Http/Controllers/OrderDeliveryController.php:21
 * @route '/orders/{order}/lines/{line}/deliveries'
 */
store.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OrderDeliveryController::store
 * @see app/Http/Controllers/OrderDeliveryController.php:21
 * @route '/orders/{order}/lines/{line}/deliveries'
 */
    const storeForm = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OrderDeliveryController::store
 * @see app/Http/Controllers/OrderDeliveryController.php:21
 * @route '/orders/{order}/lines/{line}/deliveries'
 */
        storeForm.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\OrderDeliveryController::destroy
 * @see app/Http/Controllers/OrderDeliveryController.php:28
 * @route '/orders/{order}/lines/{line}/deliveries/back'
 */
export const destroy = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(args, options),
    method: 'post',
})

destroy.definition = {
    methods: ["post"],
    url: '/orders/{order}/lines/{line}/deliveries/back',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OrderDeliveryController::destroy
 * @see app/Http/Controllers/OrderDeliveryController.php:28
 * @route '/orders/{order}/lines/{line}/deliveries/back'
 */
destroy.url = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace('{line}', parsedArgs.line.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OrderDeliveryController::destroy
 * @see app/Http/Controllers/OrderDeliveryController.php:28
 * @route '/orders/{order}/lines/{line}/deliveries/back'
 */
destroy.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OrderDeliveryController::destroy
 * @see app/Http/Controllers/OrderDeliveryController.php:28
 * @route '/orders/{order}/lines/{line}/deliveries/back'
 */
    const destroyForm = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OrderDeliveryController::destroy
 * @see app/Http/Controllers/OrderDeliveryController.php:28
 * @route '/orders/{order}/lines/{line}/deliveries/back'
 */
        destroyForm.post = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, options),
            method: 'post',
        })
    
    destroy.form = destroyForm
const deliveries = {
    store: Object.assign(store, store),
destroy: Object.assign(destroy, destroy),
}

export default deliveries