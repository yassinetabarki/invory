import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ArchiveMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveMaterialCategoryController.php:19
 * @route '/settings/material-categories/{material_category}/archive'
 */
const ArchiveMaterialCategoryController = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveMaterialCategoryController.url(args, options),
    method: 'patch',
})

ArchiveMaterialCategoryController.definition = {
    methods: ["patch"],
    url: '/settings/material-categories/{material_category}/archive',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ArchiveMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveMaterialCategoryController.php:19
 * @route '/settings/material-categories/{material_category}/archive'
 */
ArchiveMaterialCategoryController.url = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return ArchiveMaterialCategoryController.definition.url
            .replace('{material_category}', parsedArgs.material_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ArchiveMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveMaterialCategoryController.php:19
 * @route '/settings/material-categories/{material_category}/archive'
 */
ArchiveMaterialCategoryController.patch = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveMaterialCategoryController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ArchiveMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveMaterialCategoryController.php:19
 * @route '/settings/material-categories/{material_category}/archive'
 */
    const ArchiveMaterialCategoryControllerForm = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ArchiveMaterialCategoryController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ArchiveMaterialCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveMaterialCategoryController.php:19
 * @route '/settings/material-categories/{material_category}/archive'
 */
        ArchiveMaterialCategoryControllerForm.patch = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ArchiveMaterialCategoryController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    ArchiveMaterialCategoryController.form = ArchiveMaterialCategoryControllerForm
export default ArchiveMaterialCategoryController