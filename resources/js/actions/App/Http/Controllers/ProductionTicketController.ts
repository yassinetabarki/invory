import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/progress/tickets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionTicketController::index
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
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
const ProductionTicketController = { index }

export default ProductionTicketController