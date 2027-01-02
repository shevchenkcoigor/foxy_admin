import { CountryEditDetails } from './CountryEditDetails'
import { Create, SimpleForm } from 'react-admin'

const CountryEdit = () => (
    <Create>
        <SimpleForm>
            <CountryEditDetails />
        </SimpleForm>
    </Create>
)

export default CountryEdit
