import { SocialMediaEditDetails } from './SocialMediaEditDetails'
import { Create, SimpleForm } from 'react-admin'

const PageEdit = () => (
    <Create>
        <SimpleForm>
            <SocialMediaEditDetails />
        </SimpleForm>
    </Create>
)

export default PageEdit
