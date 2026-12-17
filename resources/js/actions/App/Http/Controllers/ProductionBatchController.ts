import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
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
const ProductionBatchController = { store }

export default ProductionBatchController