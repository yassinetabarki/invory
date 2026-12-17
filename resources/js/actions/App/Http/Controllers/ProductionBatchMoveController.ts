import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionBatchMoveController::store
 * @see app/Http/Controllers/ProductionBatchMoveController.php:21
 * @route '/progress/batches/{batch}/moves'
 */
export const store = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/progress/batches/{batch}/moves',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ProductionBatchMoveController::store
 * @see app/Http/Controllers/ProductionBatchMoveController.php:21
 * @route '/progress/batches/{batch}/moves'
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
* @see \App\Http\Controllers\ProductionBatchMoveController::store
 * @see app/Http/Controllers/ProductionBatchMoveController.php:21
 * @route '/progress/batches/{batch}/moves'
 */
store.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ProductionBatchMoveController::store
 * @see app/Http/Controllers/ProductionBatchMoveController.php:21
 * @route '/progress/batches/{batch}/moves'
 */
    const storeForm = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ProductionBatchMoveController::store
 * @see app/Http/Controllers/ProductionBatchMoveController.php:21
 * @route '/progress/batches/{batch}/moves'
 */
        storeForm.post = (args: { batch: number | { id: number } } | [batch: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const ProductionBatchMoveController = { store }

export default ProductionBatchMoveController