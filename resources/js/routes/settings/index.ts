import units from './units'
import materialCategories from './material-categories'
import productCategories from './product-categories'
import colours from './colours'
import sizes from './sizes'
import labels from './labels'
import productionPhases from './production-phases'
const settings = {
    units: Object.assign(units, units),
materialCategories: Object.assign(materialCategories, materialCategories),
productCategories: Object.assign(productCategories, productCategories),
colours: Object.assign(colours, colours),
sizes: Object.assign(sizes, sizes),
labels: Object.assign(labels, labels),
productionPhases: Object.assign(productionPhases, productionPhases),
}

export default settings