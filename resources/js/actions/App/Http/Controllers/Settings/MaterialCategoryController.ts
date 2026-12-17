import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/settings/material-categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::index
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:27
 * @route '/settings/material-categories'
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
* @see \App\Http\Controllers\Settings\MaterialCategoryController::store
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:42
 * @route '/settings/material-categories'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/settings/material-categories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::store
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:42
 * @route '/settings/material-categories'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::store
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:42
 * @route '/settings/material-categories'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::store
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:42
 * @route '/settings/material-categories'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::store
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:42
 * @route '/settings/material-categories'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::update
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:51
 * @route '/settings/material-categories/{material_category}'
 */
export const update = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/material-categories/{material_category}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::update
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:51
 * @route '/settings/material-categories/{material_category}'
 */
update.url = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material_category: typeof args.material_category === 'object'
                ? args.material_category.id
                : args.material_category,
                }

    return update.definition.url
            .replace('{material_category}', parsedArgs.material_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::update
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:51
 * @route '/settings/material-categories/{material_category}'
 */
update.put = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::update
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:51
 * @route '/settings/material-categories/{material_category}'
 */
    const updateForm = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::update
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:51
 * @route '/settings/material-categories/{material_category}'
 */
        updateForm.put = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Settings\MaterialCategoryController::destroy
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:60
 * @route '/settings/material-categories/{material_category}'
 */
export const destroy = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/settings/material-categories/{material_category}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::destroy
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:60
 * @route '/settings/material-categories/{material_category}'
 */
destroy.url = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material_category: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { material_category: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    material_category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        material_category: typeof args.material_category === 'object'
                ? args.material_category.id
                : args.material_category,
                }

    return destroy.definition.url
            .replace('{material_category}', parsedArgs.material_category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::destroy
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:60
 * @route '/settings/material-categories/{material_category}'
 */
destroy.delete = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::destroy
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:60
 * @route '/settings/material-categories/{material_category}'
 */
    const destroyForm = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\MaterialCategoryController::destroy
 * @see app/Http/Controllers/Settings/MaterialCategoryController.php:60
 * @route '/settings/material-categories/{material_category}'
 */
        destroyForm.delete = (args: { material_category: number | { id: number } } | [material_category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const MaterialCategoryController = { index, store, update, destroy }

export default MaterialCategoryController