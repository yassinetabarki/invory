import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/restocks/barcode',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockBarcodeController::show
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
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
const RestockBarcodeController = { show }

export default RestockBarcodeController