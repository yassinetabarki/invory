import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/orders/products/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OrderProductSearchController::index
 * @see app/Http/Controllers/OrderProductSearchController.php:20
 * @route '/orders/products/search'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
const OrderProductSearchController = { index }

export default OrderProductSearchController