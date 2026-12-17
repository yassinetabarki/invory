import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ArchiveUnitController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveUnitController.php:19
 * @route '/settings/units/{unit}/archive'
 */
const ArchiveUnitController = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveUnitController.url(args, options),
    method: 'patch',
})

ArchiveUnitController.definition = {
    methods: ["patch"],
    url: '/settings/units/{unit}/archive',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ArchiveUnitController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveUnitController.php:19
 * @route '/settings/units/{unit}/archive'
 */
ArchiveUnitController.url = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return ArchiveUnitController.definition.url
            .replace('{unit}', parsedArgs.unit.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ArchiveUnitController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveUnitController.php:19
 * @route '/settings/units/{unit}/archive'
 */
ArchiveUnitController.patch = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: ArchiveUnitController.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ArchiveUnitController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveUnitController.php:19
 * @route '/settings/units/{unit}/archive'
 */
    const ArchiveUnitControllerForm = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ArchiveUnitController.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ArchiveUnitController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveUnitController.php:19
 * @route '/settings/units/{unit}/archive'
 */
        ArchiveUnitControllerForm.patch = (args: { unit: number | { id: number } } | [unit: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ArchiveUnitController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    ArchiveUnitController.form = ArchiveUnitControllerForm
export default ArchiveUnitController