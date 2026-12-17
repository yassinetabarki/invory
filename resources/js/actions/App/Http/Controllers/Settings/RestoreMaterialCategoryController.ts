import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\RestoreMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreMaterialCategoryController.php:20
 * @route '/settings/material-categories/{material_category}/restore'
 */
const RestoreMaterialCategoryController = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreMaterialCategoryController.url(args, options),
    method: 'patch',
})

RestoreMaterialCategoryController.definition = {
    methods: ["patch"],
    url: '/settings/material-categories/{material_category}/restore',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\RestoreMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreMaterialCategoryController.php:20
 * @route '/settings/material-categories/{material_category}/restore'
 */
RestoreMaterialCategoryController.url = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material_category: typeof args.material_category === 'object'
                ? args.material_category.id
                : args.material_category,
                }

    return RestoreMaterialCategoryController.definition.url
            .replace('{material_category}', parsedArgs.material_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\RestoreMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreMaterialCategoryController.php:20
 * @route '/settings/material-categories/{material_category}/restore'
 */
RestoreMaterialCategoryController.patch = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreMaterialCategoryController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\RestoreMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreMaterialCategoryController.php:20
 * @route '/settings/material-categories/{material_category}/restore'
 */
    const RestoreMaterialCategoryControllerForm = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: RestoreMaterialCategoryController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\RestoreMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreMaterialCategoryController.php:20
 * @route '/settings/material-categories/{material_category}/restore'
 */
        RestoreMaterialCategoryControllerForm.patch = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: RestoreMaterialCategoryController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    RestoreMaterialCategoryController.form = RestoreMaterialCategoryControllerForm
export default RestoreMaterialCategoryController