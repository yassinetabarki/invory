import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/settings/production-phases',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::index
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:28
 * @route '/settings/production-phases'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::store
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:51
 * @route '/settings/production-phases'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/settings/production-phases',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::store
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:51
 * @route '/settings/production-phases'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::store
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:51
 * @route '/settings/production-phases'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::store
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:51
 * @route '/settings/production-phases'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::store
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:51
 * @route '/settings/production-phases'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:60
 * @route '/settings/production-phases/{phase}'
 */
export const update = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/production-phases/{phase}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:60
 * @route '/settings/production-phases/{phase}'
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
* @see \App\Http\Controllers\Settings\ProductionPhaseController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:60
 * @route '/settings/production-phases/{phase}'
 */
update.put = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:60
 * @route '/settings/production-phases/{phase}'
 */
    const updateForm = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::update
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:60
 * @route '/settings/production-phases/{phase}'
 */
        updateForm.put = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::destroy
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:69
 * @route '/settings/production-phases/{phase}'
 */
export const destroy = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/settings/production-phases/{phase}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::destroy
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:69
 * @route '/settings/production-phases/{phase}'
 */
destroy.url = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{phase}', parsedArgs.phase.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::destroy
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:69
 * @route '/settings/production-phases/{phase}'
 */
destroy.delete = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::destroy
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:69
 * @route '/settings/production-phases/{phase}'
 */
    const destroyForm = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseController::destroy
 * @see app/Http/Controllers/Settings/ProductionPhaseController.php:69
 * @route '/settings/production-phases/{phase}'
 */
        destroyForm.delete = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::position
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
export const position = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: position.url(args, options),
    method: 'patch',
})

position.definition = {
    methods: ["patch"],
    url: '/settings/production-phases/{phase}/position',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::position
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
position.url = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return position.definition.url
            .replace('{phase}', parsedArgs.phase.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::position
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
position.patch = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: position.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::position
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
    const positionForm = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: position.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductionPhaseOrderController::position
 * @see app/Http/Controllers/Settings/ProductionPhaseOrderController.php:19
 * @route '/settings/production-phases/{phase}/position'
 */
        positionForm.patch = (args: { phase: number | { id: number } } | [phase: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: position.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    position.form = positionForm
const productionPhases = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
position: Object.assign(position, position),
}

export default productionPhases