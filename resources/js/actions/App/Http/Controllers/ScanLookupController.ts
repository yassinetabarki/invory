import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/scan/lookup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanLookupController::show
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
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
const ScanLookupController = { show }

export default ScanLookupController