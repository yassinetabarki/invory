import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
const ArchiveProductCategoryController = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveProductCategoryController.url(args, options),
    method: 'patch',
})

ArchiveProductCategoryController.definition = {
    methods: ["patch"],
    url: '/settings/product-categories/{product_category}/archive',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
ArchiveProductCategoryController.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return ArchiveProductCategoryController.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
ArchiveProductCategoryController.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveProductCategoryController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
    const ArchiveProductCategoryControllerForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ArchiveProductCategoryController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
        ArchiveProductCategoryControllerForm.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ArchiveProductCategoryController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    ArchiveProductCategoryController.form = ArchiveProductCategoryControllerForm
export default ArchiveProductCategoryController