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
import { Outlet, useMatch } from 'react-router-dom'

import AboutMenu from '/components/about/AboutMenu'

import './AboutPage.css'

/**
 * The layout for the About section's pages.
 *
 * The About page itself is a full width marketing page, which puts the
 * About menu in its opening section, so it gets the whole width.  The other
 * pages are a column of reading under the About menu.
 *
 * The About section ignores Dark Mode: see RootLayout.
 *
 * @returns {JSX.Element}
 */
const AboutPage = function() {
    const isAboutView = useMatch({ path: '/about', end: true })

    if ( isAboutView ) {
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
