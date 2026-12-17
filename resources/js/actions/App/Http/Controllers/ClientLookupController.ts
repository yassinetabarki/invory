import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/clients/lookup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ClientLookupController::show
 * @see app/Http/Controllers/ClientLookupController.php:18
 * @route '/clients/lookup'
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
const ClientLookupController = { show }

export default ClientLookupController