import { ShippingProfileEditDetails } from './ShippingProfileEditDetails'
import { Create, SimpleForm } from 'react-admin'

const ShippingProfileEdit = () => (
    <Create>
        <SimpleForm>
            <ShippingProfileEditDetails />
        </SimpleForm>
    </Create>
)

export default ShippingProfileEdit
