/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/
import { useSelector } from 'react-redux'
import { Outlet, useLocation } from 'react-router-dom'

import { useAuthentication } from '/lib/hooks/useAuthentication'
import { useNotifications } from '/lib/hooks/useNotifications'
import { useHistoryTracking } from '/lib/hooks/useHistoryTracking'
import { isNativePlatform } from '/lib/native'

import HeaderlessLayout from '/layouts/HeaderlessLayout'
import FooterlessLayout from '/layouts/FooterlessLayout'

import Header from '/components/header/Header'
import Footer from '/components/header/Footer'
import WelcomeNotice from '/components/notices/WelcomeNotice'

import WelcomeSplash from '/pages/authentication/WelcomeSplash'
import MobileWelcomeSplash from '/pages/authentication/MobileWelcomeSplash'
import MultifactorAuthenticationPage from '/pages/authentication/MultifactorAuthenticationPage'
import LoginPage from '/pages/authentication/LoginPage'

import './AuthenticatedLayout.css'

const State = {
    Unauthenticated: 'unauthenticated',
    PendingMultifactor: 'pending-multifactor',
    Authenticated: 'authenticated'
}

const AuthenticatedLayout = function() {
    const pendingUserId = useSelector((state) => state.authentication.pendingUserId)
    const location = useLocation()
    const currentUser = useAuthentication()
    useNotifications()
    useHistoryTracking()

    let state = State.Unauthenticated
    if ( (currentUser === null || currentUser === undefined ) && pendingUserId !== null && pendingUserId !== undefined ) {
        state = State.PendingMultifactor
    } else if ( currentUser !== null && currentUser !== undefined && 'id' in currentUser) {
        state = State.Authenticated
    }

    // We don't want to show the welcome notice to people who already saw the
    // old contribution notice (who will have notices.contribution set, but not
    // notices.welcomeNotice).
    let needsWelcome = currentUser && ! currentUser.notices?.welcomeNotice && ! currentUser.notices?.contribution

    if ( state === State.Authenticated ) {
        return (
            <>
            <Header />
            <main id="authenticated">
                { needsWelcome && <WelcomeNotice /> }
                <Outlet />
            </main>
            <Footer />
            </>
        )
    } else if ( state === State.PendingMultifactor ) {
        return (
            <HeaderlessLayout>
                <MultifactorAuthenticationPage />
            </HeaderlessLayout>
        )
    }

    // Fall through to the unauthenticated state.
    // state === State.Unauthenticated
    if ( isNativePlatform() ) {
        return (
            <>
                <main>
                    <MobileWelcomeSplash />
                </main>
            </>
        )

    } else {
        if ( location.pathname === '/' ) {
            return (
                <>
                    <WelcomeSplash />
                </>
            )
        } else {
            return (
                <FooterlessLayout>
                    <LoginPage />
                </FooterlessLayout>
            )
        }
    }
}

export default AuthenticatedLayout

