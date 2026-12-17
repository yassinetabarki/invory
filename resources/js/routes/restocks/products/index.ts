import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
export const options = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/restocks/products/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
options.url = (routeOptions?: RouteQueryOptions) => {
    return options.definition.url
 + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
options.get = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
options.head = (routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(routeOptions),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
    const optionsForm = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: options.url(
            
                            routeOptions
                   ),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
        optionsForm.get = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: options.url(
                
                                routeOptions
                           ),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockProductController::options
 * @see app/Http/Controllers/RestockProductController.php:22
 * @route '/restocks/products/options'
 */
        optionsForm.head = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: options.url({
                        [routeOptions?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(routeOptions?.query ?? routeOptions?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    options.form = optionsForm
/**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
export const line = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: line.url(args, options),
    method: 'get',
})

line.definition = {
    methods: ["get","head"],
    url: '/restocks/products/{product}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
line.url = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product: typeof args.product === 'object'
                ? args.product.id
                : args.product,
                }

    return line.definition.url
            .replace('{product}', parsedArgs.product.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
line.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: line.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
line.head = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: line.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
    const lineForm = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: line.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
        lineForm.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: line.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockProductController::line
 * @see app/Http/Controllers/RestockProductController.php:27
 * @route '/restocks/products/{product}'
 */
        lineForm.head = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: line.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    line.form = lineForm
const products = {
    options: Object.assign(options, options),
line: Object.assign(line, line),
}

export default products