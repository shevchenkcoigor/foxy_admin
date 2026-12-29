import { FinancialDetailsEditDetails } from './FinancialDetailsEditDetails'
import { Create, SimpleForm } from 'react-admin'

const FinancialDetailsCreate = () => (
    <Create>
        <SimpleForm>
            <FinancialDetailsEditDetails />
        </SimpleForm>
    </Create>
)

export default FinancialDetailsCreate
