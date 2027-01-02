import { ShippingRateEditDetails } from './ShippingRateEditDetails'
import { Create, SimpleForm } from 'react-admin'

const ShippingRateEdit = () => (
    <Create>
        <SimpleForm>
            <ShippingRateEditDetails />
        </SimpleForm>
    </Create>
)

export default ShippingRateEdit
