import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\MaterialRestockController::store
 * @see app/Http/Controllers/MaterialRestockController.php:19
 * @route '/materials/{material}/restocks'
 */
export const store = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/materials/{material}/restocks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\MaterialRestockController::store
 * @see app/Http/Controllers/MaterialRestockController.php:19
 * @route '/materials/{material}/restocks'
 */
store.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MaterialRestockController::store
 * @see app/Http/Controllers/MaterialRestockController.php:19
 * @route '/materials/{material}/restocks'
 */
store.post = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\MaterialRestockController::store
 * @see app/Http/Controllers/MaterialRestockController.php:19
 * @route '/materials/{material}/restocks'
 */
    const storeForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MaterialRestockController::store
 * @see app/Http/Controllers/MaterialRestockController.php:19
 * @route '/materials/{material}/restocks'
 */
        storeForm.post = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const MaterialRestockController = { store }

export default MaterialRestockController