import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/clients/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ClientOptionController::index
 * @see app/Http/Controllers/ClientOptionController.php:18
 * @route '/clients/options'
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
const ClientOptionController = { index }

export default ClientOptionController