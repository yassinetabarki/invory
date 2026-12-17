import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
const MaterialRestockSheetController = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: MaterialRestockSheetController.url(args, options),
    method: 'get',
})

MaterialRestockSheetController.definition = {
    methods: ["get","head"],
    url: '/materials/{material}/restock-sheet',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
MaterialRestockSheetController.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return MaterialRestockSheetController.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
MaterialRestockSheetController.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: MaterialRestockSheetController.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
MaterialRestockSheetController.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: MaterialRestockSheetController.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
    const MaterialRestockSheetControllerForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: MaterialRestockSheetController.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
        MaterialRestockSheetControllerForm.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: MaterialRestockSheetController.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
        MaterialRestockSheetControllerForm.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: MaterialRestockSheetController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    MaterialRestockSheetController.form = MaterialRestockSheetControllerForm
export default MaterialRestockSheetController