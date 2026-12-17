import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
import piece from './piece'
import pieces from './pieces'
/**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
export const show = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/orders/{order}/lines/{line}/production',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
show.url = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    order: args[0],
                    line: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        order: typeof args.order === 'object'
                ? args.order.id
                : args.order,
                                line: typeof args.line === 'object'
                ? args.line.id
                : args.line,
                }

    return show.definition.url
            .replace('{order}', parsedArgs.order.toString())
            .replace('{line}', parsedArgs.line.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
show.get = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
show.head = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
    const showForm = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
        showForm.get = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OrderProductionController::show
 * @see app/Http/Controllers/OrderProductionController.php:23
 * @route '/orders/{order}/lines/{line}/production'
 */
        showForm.head = (args: { order: number | { id: number }, line: number | { id: number } } | [order: number | { id: number }, line: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const production = {
    show: Object.assign(show, show),
piece: Object.assign(piece, piece),
pieces: Object.assign(pieces, pieces),
}

export default production