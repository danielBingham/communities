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

import { useNativeDeepLinks } from '/lib/hooks/useNativeDeepLinks'
import { useAppState } from '/lib/hooks/useAppState'
import { useVersion } from '/lib/hooks/useVersion'
import { useScrollRestoration } from '/lib/hooks/useScrollRestoration'

import "./RootLayout.css"

/**
 * Whether `pathname` is one of the About section's pages.
 *
 * @param {string} pathname The path of the page, from the location.
 *
 * @returns {boolean}
 */
export const isAboutPath = function(pathname) {
    return pathname === '/about' || pathname.startsWith('/about/')
}

/**
 * The pages outside the About section that share its design: the forms for
 * logging in, signing up and asking to reset a password, which use
 * `AboutFormPage`.
 */
const ABOUT_FORM_PAGES = [ '/login', '/register', '/reset-password-request' ]

/**
 * Whether the page at `pathname` stays in the light theme for a user who
 * turned on Dark Mode: the About pages, and the forms that share their
 * design.
 *
 * @param {string} pathname The path of the page, from the location.
 *
 * @returns {boolean}
 */
export const ignoresDarkMode = function(pathname) {
    // The router matches these with a trailing slash too.
    return isAboutPath(pathname) || ABOUT_FORM_PAGES.includes(pathname.replace(/\/+$/, ''))
}

/**
 * The layout every route renders inside: it runs the app wide hooks, and
 * applies the user's theme.
 *
 * The About pages ignore Dark Mode, as do the login, registration and
 * password reset request pages, which share their design.  They're the
 * platform's public face, designed for the light theme only, and the header
 * and menus over their light backgrounds would be unreadable in the dark
 * one.
 *
 * @returns {JSX.Element}
 */
const RootLayout = function() {
    const currentUser = useSelector((state) => state.authentication.currentUser)
    const location = useLocation()
    const darkMode = currentUser?.settings?.darkMode === true && ! ignoresDarkMode(location.pathname)

    useNativeDeepLinks()
    useAppState()
    useVersion()
    useScrollRestoration()

    return (
        <div id="root-layout" className={`root-layout ${ darkMode ? 'dark' : '' }`}>
            <Outlet />
        </div>
    )
}

export default RootLayout 
