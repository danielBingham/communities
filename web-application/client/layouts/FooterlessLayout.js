import { Outlet } from 'react-router-dom'

import Header from '/components/header/Header'

import './FooterlessLayout.css'

const FooterlessLayout = function({ children }) {

    return (
        <div className="footerless-layout">
            <Header transparent />
            <main id="footerless">
                { children ?? <Outlet /> }
            </main>
        </div>
    )
}

export default FooterlessLayout
