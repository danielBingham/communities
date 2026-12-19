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
import { Link } from 'react-router-dom'

import '../theme.css'
import './AboutCard.css'

/**
 * A white card with a soft border, for the About pages.  It keeps its
 * colors in every theme, unlike the ui kit's Card.
 *
 * Give it `to` or `href` to make the whole card a link: `to` for a path
 * within Communities, followed in the app, and `href` for an address off of
 * Communities, opened in a new tab.
 *
 * A raised card is larger and lifted off the page, with room around what it
 * holds: it's for a form, such as the login form, set over a band.
 *
 * @param {Object} props
 * @param {string} [props.id] The card's id.
 * @param {boolean} [props.raised=false] Whether it's a raised card.
 * @param {string} [props.className] Classes to add to the card.
 * @param {string} [props.to] A path within Communities the card links to.
 * @param {string} [props.href] An address off of Communities the card links
 * to.
 * @param {JSX.Element|JSX.Element[]} props.children The card's content.
 *
 * @returns {JSX.Element}
 */
const AboutCard = function({ id, raised, className, to, href, children }) {
    const classes = `about-card ${ to || href ? 'about-card--link' : '' } ${ raised === true ? 'about-card--raised' : '' } ${ className ? className : '' }`

    if ( href !== undefined && href !== null ) {
        return (
            <a id={id} className={classes} href={href} target="_blank" rel="noopener noreferrer">{ children }</a>
        )
    } else if ( to !== undefined && to !== null ) {
        return (
            <Link id={id} className={classes} to={to}>{ children }</Link>
        )
    }

    return (
        <div id={id} className={classes}>{ children }</div>
    )
}

export default AboutCard
