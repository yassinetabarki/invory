import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/settings/sizes',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\SizeController::index
 * @see app/Http/Controllers/Settings/SizeController.php:27
 * @route '/settings/sizes'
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
* @see \App\Http\Controllers\Settings\SizeController::store
 * @see app/Http/Controllers/Settings/SizeController.php:50
 * @route '/settings/sizes'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/settings/sizes',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\SizeController::store
 * @see app/Http/Controllers/Settings/SizeController.php:50
 * @route '/settings/sizes'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\SizeController::store
 * @see app/Http/Controllers/Settings/SizeController.php:50
 * @route '/settings/sizes'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\SizeController::store
 * @see app/Http/Controllers/Settings/SizeController.php:50
 * @route '/settings/sizes'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\SizeController::store
 * @see app/Http/Controllers/Settings/SizeController.php:50
 * @route '/settings/sizes'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Settings\SizeController::update
 * @see app/Http/Controllers/Settings/SizeController.php:59
 * @route '/settings/sizes/{size}'
 */
export const update = (args: { size: number | { id: number } } | [size: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/sizes/{size}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\SizeController::update
 * @see app/Http/Controllers/Settings/SizeController.php:59
 * @route '/settings/sizes/{size}'
 */
update.url = (args: { size: number | { id: number } } | [size: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { size: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { size: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    size: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        size: typeof args.size === 'object'
                ? args.size.id
                : args.size,
                }

    return update.definition.url
            .replace('{size}', parsedArgs.size.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\SizeController::update
 * @see app/Http/Controllers/Settings/SizeController.php:59
 * @route '/settings/sizes/{size}'
 */
update.put = (args: { size: number | { id: number } } | [size: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\SizeController::update
 * @see app/Http/Controllers/Settings/SizeController.php:59
 * @route '/settings/sizes/{size}'
 */
    const updateForm = (args: { size: number | { id: number } } | [size: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\SizeController::update
 * @see app/Http/Controllers/Settings/SizeController.php:59
 * @route '/settings/sizes/{size}'
 */
        updateForm.put = (args: { size: number | { id: number } } | [size: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const sizes = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
}

export default sizes