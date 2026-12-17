import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
const MaterialStockTotalController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: MaterialStockTotalController.url(options),
    method: 'get',
})

MaterialStockTotalController.definition = {
    methods: ["get","head"],
    url: '/materials/stock-total',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
MaterialStockTotalController.url = (options?: RouteQueryOptions) => {
    return MaterialStockTotalController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
MaterialStockTotalController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: MaterialStockTotalController.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
MaterialStockTotalController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: MaterialStockTotalController.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
    const MaterialStockTotalControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: MaterialStockTotalController.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
        MaterialStockTotalControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: MaterialStockTotalController.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
        MaterialStockTotalControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: MaterialStockTotalController.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    MaterialStockTotalController.form = MaterialStockTotalControllerForm
export default MaterialStockTotalController