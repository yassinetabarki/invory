import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/scan',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanController::index
 * @see app/Http/Controllers/ScanController.php:28
 * @route '/scan'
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
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
const showc6fcaf5726e7bcebade52cffeacbc36b = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, options),
    method: 'get',
})

showc6fcaf5726e7bcebade52cffeacbc36b.definition = {
    methods: ["get","head"],
    url: '/scan/t/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
showc6fcaf5726e7bcebade52cffeacbc36b.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { code: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    code: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        code: args.code,
                }

    return showc6fcaf5726e7bcebade52cffeacbc36b.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
showc6fcaf5726e7bcebade52cffeacbc36b.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
showc6fcaf5726e7bcebade52cffeacbc36b.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
    const showc6fcaf5726e7bcebade52cffeacbc36bForm = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
        showc6fcaf5726e7bcebade52cffeacbc36bForm.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
        showc6fcaf5726e7bcebade52cffeacbc36bForm.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showc6fcaf5726e7bcebade52cffeacbc36b.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showc6fcaf5726e7bcebade52cffeacbc36b.form = showc6fcaf5726e7bcebade52cffeacbc36bForm
    /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
const show5d83222e4369be58b4f08bc52b90fc45 = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show5d83222e4369be58b4f08bc52b90fc45.url(args, options),
    method: 'get',
})

show5d83222e4369be58b4f08bc52b90fc45.definition = {
    methods: ["get","head"],
    url: '/scan/u/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
show5d83222e4369be58b4f08bc52b90fc45.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { code: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    code: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        code: args.code,
                }

    return show5d83222e4369be58b4f08bc52b90fc45.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
show5d83222e4369be58b4f08bc52b90fc45.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show5d83222e4369be58b4f08bc52b90fc45.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
show5d83222e4369be58b4f08bc52b90fc45.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show5d83222e4369be58b4f08bc52b90fc45.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
    const show5d83222e4369be58b4f08bc52b90fc45Form = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show5d83222e4369be58b4f08bc52b90fc45.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
        show5d83222e4369be58b4f08bc52b90fc45Form.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show5d83222e4369be58b4f08bc52b90fc45.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanController::show
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
        show5d83222e4369be58b4f08bc52b90fc45Form.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show5d83222e4369be58b4f08bc52b90fc45.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show5d83222e4369be58b4f08bc52b90fc45.form = show5d83222e4369be58b4f08bc52b90fc45Form

/**
* Multiple routes resolve to \App\Http\Controllers\ScanController::show, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `show['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const show = {
    '/scan/t/{code}': showc6fcaf5726e7bcebade52cffeacbc36b,
    '/scan/u/{code}': show5d83222e4369be58b4f08bc52b90fc45,
}

const ScanController = { index, show }

export default ScanController