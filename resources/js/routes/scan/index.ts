import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import batches from './batches'
import units from './units'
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
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
export const ticket = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ticket.url(args, options),
    method: 'get',
})

ticket.definition = {
    methods: ["get","head"],
    url: '/scan/t/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
ticket.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return ticket.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
ticket.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ticket.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
ticket.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ticket.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
    const ticketForm = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: ticket.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
        ticketForm.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ticket.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanController::ticket
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/t/{code}'
 */
        ticketForm.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ticket.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    ticket.form = ticketForm
/**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
export const unit = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unit.url(args, options),
    method: 'get',
})

unit.definition = {
    methods: ["get","head"],
    url: '/scan/u/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
unit.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return unit.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
unit.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
unit.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: unit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
    const unitForm = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: unit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
        unitForm.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: unit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanController::unit
 * @see app/Http/Controllers/ScanController.php:33
 * @route '/scan/u/{code}'
 */
        unitForm.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: unit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    unit.form = unitForm
/**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
export const lookup = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: lookup.url(options),
    method: 'get',
})

lookup.definition = {
    methods: ["get","head"],
    url: '/scan/lookup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
lookup.url = (options?: RouteQueryOptions) => {
    return lookup.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
lookup.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: lookup.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
lookup.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: lookup.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
    const lookupForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: lookup.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
        lookupForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: lookup.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ScanLookupController::lookup
 * @see app/Http/Controllers/ScanLookupController.php:19
 * @route '/scan/lookup'
 */
        lookupForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: lookup.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    lookup.form = lookupForm
const scan = {
    index: Object.assign(index, index),
ticket: Object.assign(ticket, ticket),
unit: Object.assign(unit, unit),
lookup: Object.assign(lookup, lookup),
batches: Object.assign(batches, batches),
units: Object.assign(units, units),
}

export default scan