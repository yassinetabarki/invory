import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/settings/product-categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::index
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:33
 * @route '/settings/product-categories'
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
* @see \App\Http\Controllers\Settings\ProductCategoryController::store
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:47
 * @route '/settings/product-categories'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/settings/product-categories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::store
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:47
 * @route '/settings/product-categories'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::store
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:47
 * @route '/settings/product-categories'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::store
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:47
 * @route '/settings/product-categories'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::store
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:47
 * @route '/settings/product-categories'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::update
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:56
 * @route '/settings/product-categories/{product_category}'
 */
export const update = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/product-categories/{product_category}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::update
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:56
 * @route '/settings/product-categories/{product_category}'
 */
update.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product_category: typeof args.product_category === 'object'
                ? args.product_category.id
                : args.product_category,
                }

    return update.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::update
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:56
 * @route '/settings/product-categories/{product_category}'
 */
update.put = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::update
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:56
 * @route '/settings/product-categories/{product_category}'
 */
    const updateForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::update
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:56
 * @route '/settings/product-categories/{product_category}'
 */
        updateForm.put = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::destroy
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:65
 * @route '/settings/product-categories/{product_category}'
 */
export const destroy = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/settings/product-categories/{product_category}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::destroy
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:65
 * @route '/settings/product-categories/{product_category}'
 */
destroy.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product_category: typeof args.product_category === 'object'
                ? args.product_category.id
                : args.product_category,
                }

    return destroy.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ProductCategoryController::destroy
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:65
 * @route '/settings/product-categories/{product_category}'
 */
destroy.delete = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::destroy
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:65
 * @route '/settings/product-categories/{product_category}'
 */
    const destroyForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ProductCategoryController::destroy
 * @see app/Http/Controllers/Settings/ProductCategoryController.php:65
 * @route '/settings/product-categories/{product_category}'
 */
        destroyForm.delete = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
export const archive = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: archive.url(args, options),
    method: 'patch',
})

archive.definition = {
    methods: ["patch"],
    url: '/settings/product-categories/{product_category}/archive',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
archive.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product_category: typeof args.product_category === 'object'
                ? args.product_category.id
                : args.product_category,
                }

    return archive.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
archive.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: archive.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
    const archiveForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: archive.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\ArchiveProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/ArchiveProductCategoryController.php:19
 * @route '/settings/product-categories/{product_category}/archive'
 */
        archiveForm.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: archive.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    archive.form = archiveForm
/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
export const restore = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: restore.url(args, options),
    method: 'patch',
})

restore.definition = {
    methods: ["patch"],
    url: '/settings/product-categories/{product_category}/restore',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
restore.url = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { product_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { product_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    product_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        product_category: typeof args.product_category === 'object'
                ? args.product_category.id
                : args.product_category,
                }

    return restore.definition.url
            .replace('{product_category}', parsedArgs.product_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
restore.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: restore.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
    const restoreForm = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: restore.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\RestoreProductCategoryController::__invoke
 * @see app/Http/Controllers/Settings/RestoreProductCategoryController.php:20
 * @route '/settings/product-categories/{product_category}/restore'
 */
        restoreForm.patch = (args: { product_category: number | { id: number } } | [product_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: restore.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    restore.form = restoreForm
const productCategories = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
archive: Object.assign(archive, archive),
restore: Object.assign(restore, restore),
}

export default productCategories