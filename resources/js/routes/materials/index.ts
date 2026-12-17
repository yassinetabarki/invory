import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import restocks from './restocks'
import colours from './colours'
/**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
export const options = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/materials/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
options.url = (routeOptions?: RouteQueryOptions) => {
    return options.definition.url
 + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
options.get = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
options.head = (routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(routeOptions),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
    const optionsForm = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: options.url(
            
                            routeOptions
                   ),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
 */
        optionsForm.get = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: options.url(
                
                                routeOptions
                           ),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialOptionController::options
 * @see app/Http/Controllers/MaterialOptionController.php:18
 * @route '/materials/options'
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
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
export const stockTotal = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stockTotal.url(options),
    method: 'get',
})

stockTotal.definition = {
    methods: ["get","head"],
    url: '/materials/stock-total',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
stockTotal.url = (options?: RouteQueryOptions) => {
    return stockTotal.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
stockTotal.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stockTotal.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
stockTotal.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: stockTotal.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
    const stockTotalForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: stockTotal.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
        stockTotalForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: stockTotal.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialStockTotalController::__invoke
 * @see app/Http/Controllers/MaterialStockTotalController.php:22
 * @route '/materials/stock-total'
 */
        stockTotalForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: stockTotal.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    stockTotal.form = stockTotalForm
/**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/materials',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialController::index
 * @see app/Http/Controllers/MaterialController.php:40
 * @route '/materials'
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
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/materials/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialController::create
 * @see app/Http/Controllers/MaterialController.php:91
 * @route '/materials/create'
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
* @see \App\Http\Controllers\MaterialController::store
 * @see app/Http/Controllers/MaterialController.php:101
 * @route '/materials'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/materials',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\MaterialController::store
 * @see app/Http/Controllers/MaterialController.php:101
 * @route '/materials'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::store
 * @see app/Http/Controllers/MaterialController.php:101
 * @route '/materials'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\MaterialController::store
 * @see app/Http/Controllers/MaterialController.php:101
 * @route '/materials'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MaterialController::store
 * @see app/Http/Controllers/MaterialController.php:101
 * @route '/materials'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
export const show = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/materials/{material}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
show.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return show.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
show.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
show.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
    const showForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
        showForm.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialController::show
 * @see app/Http/Controllers/MaterialController.php:110
 * @route '/materials/{material}'
 */
        showForm.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
export const edit = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/materials/{material}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
edit.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return edit.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
edit.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
edit.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
    const editForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
        editForm.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialController::edit
 * @see app/Http/Controllers/MaterialController.php:127
 * @route '/materials/{material}/edit'
 */
        editForm.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
export const update = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/materials/{material}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
update.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return update.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
update.put = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
update.patch = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
    const updateForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
        updateForm.put = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\MaterialController::update
 * @see app/Http/Controllers/MaterialController.php:138
 * @route '/materials/{material}'
 */
        updateForm.patch = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\MaterialController::destroy
 * @see app/Http/Controllers/MaterialController.php:147
 * @route '/materials/{material}'
 */
export const destroy = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/materials/{material}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\MaterialController::destroy
 * @see app/Http/Controllers/MaterialController.php:147
 * @route '/materials/{material}'
 */
destroy.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return destroy.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialController::destroy
 * @see app/Http/Controllers/MaterialController.php:147
 * @route '/materials/{material}'
 */
destroy.delete = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\MaterialController::destroy
 * @see app/Http/Controllers/MaterialController.php:147
 * @route '/materials/{material}'
 */
    const destroyForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MaterialController::destroy
 * @see app/Http/Controllers/MaterialController.php:147
 * @route '/materials/{material}'
 */
        destroyForm.delete = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
export const restockSheet = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: restockSheet.url(args, options),
    method: 'get',
})

restockSheet.definition = {
    methods: ["get","head"],
    url: '/materials/{material}/restock-sheet',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
restockSheet.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material: typeof args.material === 'object'
                ? args.material.id
                : args.material,
                }

    return restockSheet.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
restockSheet.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: restockSheet.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
restockSheet.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: restockSheet.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
    const restockSheetForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: restockSheet.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
        restockSheetForm.get = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: restockSheet.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MaterialRestockSheetController::__invoke
 * @see app/Http/Controllers/MaterialRestockSheetController.php:16
 * @route '/materials/{material}/restock-sheet'
 */
        restockSheetForm.head = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: restockSheet.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    restockSheet.form = restockSheetForm
const materials = {
    options: Object.assign(options, options),
stockTotal: Object.assign(stockTotal, stockTotal),
index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
show: Object.assign(show, show),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
restocks: Object.assign(restocks, restocks),
colours: Object.assign(colours, colours),
restockSheet: Object.assign(restockSheet, restockSheet),
}

export default materials