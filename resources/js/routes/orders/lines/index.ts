import deliveries from './deliveries'
import cancellations from './cancellations'
import production from './production'
const lines = {
    deliveries: Object.assign(deliveries, deliveries),
cancellations: Object.assign(cancellations, cancellations),
production: Object.assign(production, production),
}

export default lines