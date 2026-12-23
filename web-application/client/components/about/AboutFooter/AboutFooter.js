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
import AboutMenu from '/components/about/AboutMenu'

import '../theme.css'
import './AboutFooter.css'

/**
 * The footer for the welcome page and the About pages: the About menu again,
 * after "Learn more", in a thin aqua band.
 *
 * Its menu is named "Learn more", so on an About page, where the menu also
 * opens the page, screen readers can tell the two apart.
 *
 * @param {Object} props
 * @param {string} [props.className] Classes to add to the footer.
 *
 * @returns {JSX.Element}
 */
const AboutFooter = function({ className }) {
    return (
        <footer className={`about-footer ${ className ? className : '' }`}>
            <span className="about-footer__label" aria-hidden="true">Learn more</span>
            <AboutMenu label="Learn more" />
        </footer>
    )
}

export default AboutFooter
