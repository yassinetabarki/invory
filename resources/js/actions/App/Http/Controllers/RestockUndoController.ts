import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\RestockUndoController::store
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
export const store = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/restocks/{restock}/undo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RestockUndoController::store
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
store.url = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{restock}', parsedArgs.restock.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RestockUndoController::store
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
store.post = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RestockUndoController::store
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
    const storeForm = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RestockUndoController::store
 * @see app/Http/Controllers/RestockUndoController.php:22
 * @route '/restocks/{restock}/undo'
 */
        storeForm.post = (args: { restock: number | { id: number } } | [restock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const RestockUndoController = { store }

export default RestockUndoController