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
import './AboutButton.css'

/**
 * A link styled as a button, for the About pages' calls to action.
 *
 * It's a real link, rather than the ui kit's Button (a button that navigates
 * in its click handler), so it can be opened in a new tab and followed by
 * search engines, and it keeps its colors in every theme.
 *
 * @param {Object} props
 * @param {string} [props.to] A path within Communities, followed in the app.
 * @param {string} [props.href] An address off of Communities, opened in a new
 * tab.  Give `to` or `href`, not both.
 * @param {string} [props.type='success'] 'success' (green), 'primary' (blue),
 * 'outline' (navy outline), or 'inverse' (white, for a navy band).
 * @param {string} [props.size] 'big' for a hero sized button.
 * @param {string} [props.className] Classes to add to the button.
 * @param {JSX.Element|string} props.children The button's label.
 *
 * @returns {JSX.Element}
 */
const AboutButton = function({ to, href, type, size, className, children }) {
    const classes = `about-button about-button--${ type ? type : 'success' } ${ size === 'big' ? 'about-button--big' : '' } ${ className ? className : '' }`

    if ( href !== undefined && href !== null ) {
        return (
            <a className={classes} href={href} target="_blank" rel="noopener noreferrer">{ children }</a>
        )
    }

    return (
        <Link className={classes} to={to}>{ children }</Link>
    )
}

export default AboutButton
