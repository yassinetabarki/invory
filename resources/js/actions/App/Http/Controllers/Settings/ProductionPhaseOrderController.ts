import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
export const update = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/settings/production-phases/{phase}/position',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
update.url = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { phase: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { phase: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    phase: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        phase: typeof args.phase === 'object'
                ? args.phase.id
                : args.phase,
                }

    return update.definition.url
            .replace('{phase}', parsedArgs.phase.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
update.patch = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
    const updateForm = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
        updateForm.patch = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const ProductionPhaseOrderController = { update }

export default ProductionPhaseOrderController