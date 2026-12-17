import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import products from './products'
/**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
export const barcode = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcode.url(options),
    method: 'get',
})

barcode.definition = {
    methods: ["get","head"],
    url: '/restocks/barcode',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
barcode.url = (options?: RouteQueryOptions) => {
    return barcode.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
barcode.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcode.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
barcode.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: barcode.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
    const barcodeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: barcode.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
        barcodeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: barcode.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockBarcodeController::barcode
 * @see app/Http/Controllers/RestockBarcodeController.php:20
 * @route '/restocks/barcode'
 */
        barcodeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: barcode.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    barcode.form = barcodeForm
/**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/restocks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockController::index
 * @see app/Http/Controllers/RestockController.php:33
 * @route '/restocks'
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
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/restocks/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RestockController::create
 * @see app/Http/Controllers/RestockController.php:51
 * @route '/restocks/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\RestockController::store
 * @see app/Http/Controllers/RestockController.php:67
 * @route '/restocks'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/restocks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RestockController::store
 * @see app/Http/Controllers/RestockController.php:67
 * @route '/restocks'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockController::store
 * @see app/Http/Controllers/RestockController.php:67
 * @route '/restocks'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RestockController::store
 * @see app/Http/Controllers/RestockController.php:67
 * @route '/restocks'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RestockController::store
 * @see app/Http/Controllers/RestockController.php:67
 * @route '/restocks'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\RestockUndoController::undo
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
export const undo = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: undo.url(args, options),
    method: 'post',
})

undo.definition = {
    methods: ["post"],
    url: '/restocks/{restock}/undo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RestockUndoController::undo
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
undo.url = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { restock: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { restock: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    restock: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        restock: typeof args.restock === 'object'
                ? args.restock.id
                : args.restock,
                }

    return undo.definition.url
            .replace('{restock}', parsedArgs.restock.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockUndoController::undo
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
undo.post = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: undo.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RestockUndoController::undo
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
    const undoForm = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: undo.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RestockUndoController::undo
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
        undoForm.post = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: undo.url(args, options),
            method: 'post',
        })
    
    undo.form = undoForm
const restocks = {
    products: Object.assign(products, products),
barcode: Object.assign(barcode, barcode),
index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
undo: Object.assign(undo, undo),
}

export default restocks