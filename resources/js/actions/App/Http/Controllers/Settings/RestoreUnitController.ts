import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\RestoreUnitController::__invoke
 * @see app/Http/Controllers/Settings/RestoreUnitController.php:20
 * @route '/settings/units/{unit}/restore'
 */
const RestoreUnitController = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreUnitController.url(args, options),
    method: 'patch',
})

RestoreUnitController.definition = {
    methods: ["patch"],
    url: '/settings/units/{unit}/restore',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\RestoreUnitController::__invoke
 * @see app/Http/Controllers/Settings/RestoreUnitController.php:20
 * @route '/settings/units/{unit}/restore'
 */
RestoreUnitController.url = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { unit: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { unit: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    unit: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        unit: typeof args.unit === 'object'
                ? args.unit.id
                : args.unit,
                }

    return RestoreUnitController.definition.url
            .replace('{unit}', parsedArgs.unit.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\RestoreUnitController::__invoke
 * @see app/Http/Controllers/Settings/RestoreUnitController.php:20
 * @route '/settings/units/{unit}/restore'
 */
RestoreUnitController.patch = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: RestoreUnitController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\RestoreUnitController::__invoke
 * @see app/Http/Controllers/Settings/RestoreUnitController.php:20
 * @route '/settings/units/{unit}/restore'
 */
    const RestoreUnitControllerForm = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: RestoreUnitController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\RestoreUnitController::__invoke
 * @see app/Http/Controllers/Settings/RestoreUnitController.php:20
 * @route '/settings/units/{unit}/restore'
 */
        RestoreUnitControllerForm.patch = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: RestoreUnitController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    RestoreUnitController.form = RestoreUnitControllerForm
export default RestoreUnitController