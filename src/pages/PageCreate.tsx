import { PageEditDetails } from './PageEditDetails'
import { Create, SimpleForm } from 'react-admin'

const PageEdit = () => (
    <Create>
        <SimpleForm>
            <PageEditDetails />
        </SimpleForm>
    </Create>
)

export default PageEdit
