import { Outlet } from 'react-router-dom'

import Header from '/components/header/Header'

import './FooterlessLayout.css'

const FooterlessLayout = function() {

    return (
        <div className="footerless-layout">
            <Header transparent />
            <main id="footerless">
                <Outlet />
            </main>
        </div>
    )
}

export default FooterlessLayout
