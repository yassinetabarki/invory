import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
 */
export const line = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: line.url(args, options),
    method: 'get',
})

line.definition = {
    methods: ["get","head"],
    url: '/progress/products/{product}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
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
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
 */
line.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: line.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
 */
line.head = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: line.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
 */
    const lineForm = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: line.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
 */
        lineForm.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: line.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionProductController::line
 * @see app/Http/Controllers/ProductionProductController.php:21
 * @route '/progress/products/{product}'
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
/**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
export const materials = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materials.url(args, options),
    method: 'get',
})

materials.definition = {
    methods: ["get","head"],
    url: '/progress/products/{product}/materials',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
materials.url = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return materials.definition.url
            .replace('{product}', parsedArgs.product.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
materials.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materials.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
materials.head = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: materials.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
    const materialsForm = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: materials.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
        materialsForm.get = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: materials.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ProductionProductMaterialController::materials
 * @see app/Http/Controllers/ProductionProductMaterialController.php:20
 * @route '/progress/products/{product}/materials'
 */
        materialsForm.head = (args: { product: number | { id: number } } | [product: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: materials.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    materials.form = materialsForm
const products = {
    line: Object.assign(line, line),
materials: Object.assign(materials, materials),
}

export default products