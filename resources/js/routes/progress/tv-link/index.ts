import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/progress/tv-link',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TvLinkController::show
 * @see app/Http/Controllers/TvLinkController.php:30
 * @route '/progress/tv-link'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\TvLinkController::store
 * @see app/Http/Controllers/TvLinkController.php:41
 * @route '/progress/tv-link'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/progress/tv-link',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TvLinkController::store
 * @see app/Http/Controllers/TvLinkController.php:41
 * @route '/progress/tv-link'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvLinkController::store
 * @see app/Http/Controllers/TvLinkController.php:41
 * @route '/progress/tv-link'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TvLinkController::store
 * @see app/Http/Controllers/TvLinkController.php:41
 * @route '/progress/tv-link'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TvLinkController::store
 * @see app/Http/Controllers/TvLinkController.php:41
 * @route '/progress/tv-link'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\TvLinkController::look
 * @see app/Http/Controllers/TvLinkController.php:52
 * @route '/progress/tv-link/look'
 */
export const look = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: look.url(options),
    method: 'patch',
})

look.definition = {
    methods: ["patch"],
    url: '/progress/tv-link/look',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\TvLinkController::look
 * @see app/Http/Controllers/TvLinkController.php:52
 * @route '/progress/tv-link/look'
 */
look.url = (options?: RouteQueryOptions) => {
    return look.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvLinkController::look
 * @see app/Http/Controllers/TvLinkController.php:52
 * @route '/progress/tv-link/look'
 */
look.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: look.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\TvLinkController::look
 * @see app/Http/Controllers/TvLinkController.php:52
 * @route '/progress/tv-link/look'
 */
    const lookForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: look.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TvLinkController::look
 * @see app/Http/Controllers/TvLinkController.php:52
 * @route '/progress/tv-link/look'
 */
        lookForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: look.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    look.form = lookForm
/**
* @see \App\Http\Controllers\TvLinkController::destroy
 * @see app/Http/Controllers/TvLinkController.php:73
 * @route '/progress/tv-link'
 */
export const destroy = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/progress/tv-link',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\TvLinkController::destroy
 * @see app/Http/Controllers/TvLinkController.php:73
 * @route '/progress/tv-link'
 */
destroy.url = (options?: RouteQueryOptions) => {
    return destroy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvLinkController::destroy
 * @see app/Http/Controllers/TvLinkController.php:73
 * @route '/progress/tv-link'
 */
destroy.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\TvLinkController::destroy
 * @see app/Http/Controllers/TvLinkController.php:73
 * @route '/progress/tv-link'
 */
    const destroyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TvLinkController::destroy
 * @see app/Http/Controllers/TvLinkController.php:73
 * @route '/progress/tv-link'
 */
        destroyForm.delete = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const tvLink = {
    show: Object.assign(show, show),
store: Object.assign(store, store),
look: Object.assign(look, look),
destroy: Object.assign(destroy, destroy),
}

export default tvLink