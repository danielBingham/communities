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
import { Outlet } from 'react-router-dom'

import AboutFooter from '/components/about/AboutFooter'

import './AboutPage.css'

/**
 * The layout for the About section's pages.
 *
 * Each About page is full width, and opens with an AboutMasthead, which holds
 * the About menu. The layout closes every page with the AboutFooter, which
 * holds the menu again, under "Learn more".
 *
 * The About section ignores Dark Mode: see RootLayout.
 *
 * @returns {JSX.Element}
 */
const AboutPage = function() {
    return (
        <div id="about-page" className="about-page">
            <Outlet />
            <AboutFooter />
        </div>
    )
}

export default AboutPage
