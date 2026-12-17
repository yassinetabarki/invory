import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
const RestoreProductCategoryController = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreProductCategoryController.url(args, options),
    method: 'patch',
})

RestoreProductCategoryController.definition = {
    methods: ["patch"],
    url: '/settings/product-categories/{product_category}/restore',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
RestoreProductCategoryController.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product_category: typeof args.product_category === 'object'
                ? args.product_category.id
                : args.product_category,
                }

    return RestoreProductCategoryController.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
RestoreProductCategoryController.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreProductCategoryController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
    const RestoreProductCategoryControllerForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: RestoreProductCategoryController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
        RestoreProductCategoryControllerForm.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: RestoreProductCategoryController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    RestoreProductCategoryController.form = RestoreProductCategoryControllerForm
export default RestoreProductCategoryController