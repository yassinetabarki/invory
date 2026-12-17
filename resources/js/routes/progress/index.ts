import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import products from './products'
import batches from './batches'
import tvLink from './tv-link'
/**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/progress',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProgressController::index
 * @see app/Http/Controllers/ProgressController.php:25
 * @route '/progress'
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
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
export const tickets = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tickets.url(options),
    method: 'get',
})

tickets.definition = {
    methods: ["get","head"],
    url: '/progress/tickets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
tickets.url = (options?: RouteQueryOptions) => {
    return tickets.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
tickets.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tickets.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
tickets.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: tickets.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
    const ticketsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: tickets.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
        ticketsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: tickets.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionTicketController::tickets
 * @see app/Http/Controllers/ProductionTicketController.php:22
 * @route '/progress/tickets'
 */
        ticketsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: tickets.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    tickets.form = ticketsForm
/**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
export const unitLabels = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unitLabels.url(options),
    method: 'get',
})

unitLabels.definition = {
    methods: ["get","head"],
    url: '/progress/unit-labels',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
unitLabels.url = (options?: RouteQueryOptions) => {
    return unitLabels.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
unitLabels.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unitLabels.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
unitLabels.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: unitLabels.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
    const unitLabelsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: unitLabels.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
        unitLabelsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: unitLabels.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionUnitLabelController::unitLabels
 * @see app/Http/Controllers/ProductionUnitLabelController.php:22
 * @route '/progress/unit-labels'
 */
        unitLabelsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: unitLabels.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    unitLabels.form = unitLabelsForm
const progress = {
    index: Object.assign(index, index),
products: Object.assign(products, products),
batches: Object.assign(batches, batches),
tickets: Object.assign(tickets, tickets),
unitLabels: Object.assign(unitLabels, unitLabels),
tvLink: Object.assign(tvLink, tvLink),
}

export default progress