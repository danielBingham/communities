import { Outlet } from 'react-router-dom'

import './HeaderlessLayout.css'

const HeaderlessLayout = function({ children }) {

    return (
        <main id="headerless">
            { children ?? <Outlet /> }
        </main>
    )
}

export default HeaderlessLayout
