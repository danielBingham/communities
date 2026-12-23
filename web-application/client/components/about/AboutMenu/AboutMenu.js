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
import { NavLink } from 'react-router-dom'

import '../theme.css'
import './AboutMenu.css'

/**
 * The pages of the About section, in the order the menu shows them.  `end`
 * keeps About itself from showing as active on every page under it.
 */
export const ABOUT_MENU_ITEMS = [
    { to: '/about', text: 'About', end: true },
    { to: '/about/news', text: 'News' },
    { to: '/about/faq', text: 'FAQ' },
    { to: '/about/team', text: 'Team' },
    { to: '/about/tos', text: 'Terms' },
    { to: '/about/privacy', text: 'Privacy' },
    { to: '/about/operating-agreement', text: 'Operating Agreement' },
    { to: '/about/contact', text: 'Contact' }
]

/**
 * The About section's own menu: a row of links to its pages, with the
 * current page highlighted.  The About pages use this rather than the
 * platform's NavigationMenu, so they look the same whatever the theme.
 *
 * @param {Object} props
 * @param {string} [props.label='About'] The menu's name, for screen readers:
 * give a second menu on the same page a name of its own.
 * @param {string} [props.className] Classes to add to the menu.
 *
 * @returns {JSX.Element}
 */
const AboutMenu = function({ label, className }) {
    const linkClassName = function({ isActive }) {
        return `about-menu__link ${ isActive ? 'about-menu__link--active' : '' }`
    }

    return (
        <nav className={`about-menu ${ className ? className : '' }`} aria-label={ label ? label : 'About' }>
            <ul className="about-menu__list">
                { ABOUT_MENU_ITEMS.map((item) => (
                    <li key={item.to} className="about-menu__item">
                        <NavLink to={item.to} end={item.end === true} className={linkClassName}>
                            { item.text }
                        </NavLink>
                    </li>
                )) }
            </ul>
        </nav>
    )
}

export default AboutMenu
