import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/progress/unit-labels',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionUnitLabelController::index
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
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
const ProductionUnitLabelController = { index }

export default ProductionUnitLabelController