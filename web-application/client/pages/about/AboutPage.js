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
import { Outlet, matchPath, useLocation } from 'react-router-dom'

import AboutMenu from '/components/about/AboutMenu'

import './AboutPage.css'

/**
 * The About pages that are full width, and open with an AboutMasthead, which
 * holds the About menu.  As each About page moves to the new design, it joins
 * this list.
 */
export const FULL_WIDTH_PAGES = [
    '/about',
    '/about/faq',
    '/about/team',
    '/about/tos',
    '/about/privacy',
    '/about/operating-agreement',
    '/about/contact'
]

/**
 * Whether `pathname` is one of the full width About pages.
 *
 * @param {string} pathname The page's path, from the location.
 *
 * @returns {boolean}
 */
export const isFullWidthPage = function(pathname) {
    return FULL_WIDTH_PAGES.some((path) => matchPath({ path: path, end: true }, pathname) !== null)
}

/**
 * The layout for the About section's pages.
 *
 * The full width pages (FULL_WIDTH_PAGES) get the whole width, and put the
 * About menu in their own opening section.  The other pages are a column of
 * reading under the About menu.
 *
 * The About section ignores Dark Mode: see RootLayout.
 *
 * @returns {JSX.Element}
 */
const AboutPage = function() {
    const location = useLocation()

    if ( isFullWidthPage(location.pathname) ) {
        return (
            <div id="about-page" className="about-page about-page--full">
                <Outlet />
            </div>
        )
    }

    return (
        <div id="about-page" className="about-page">
            <AboutMenu className="about-page__menu" />
            <div className="about-page__body">
                <Outlet />
            </div>
        </div>
    )
}

export default AboutPage
