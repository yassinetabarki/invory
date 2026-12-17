import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
export const show = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/tv/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
show.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    token: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        token: args.token,
                }

    return show.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
show.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
show.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
    const showForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
        showForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TvBoardController::show
 * @see app/Http/Controllers/TvBoardController.php:32
 * @route '/tv/{token}'
 */
        showForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
const TvBoardController = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: TvBoardController.url(args, options),
    method: 'get',
})

TvBoardController.definition = {
    methods: ["get","head"],
    url: '/tv/{token}/data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
TvBoardController.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    token: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        token: args.token,
                }

    return TvBoardController.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
TvBoardController.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: TvBoardController.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
TvBoardController.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: TvBoardController.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
    const TvBoardControllerForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: TvBoardController.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
        TvBoardControllerForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: TvBoardController.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TvBoardController::__invoke
 * @see app/Http/Controllers/TvBoardController.php:70
 * @route '/tv/{token}/data'
 */
        TvBoardControllerForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: TvBoardController.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    TvBoardController.form = TvBoardControllerForm
TvBoardController.show = show

export default TvBoardController