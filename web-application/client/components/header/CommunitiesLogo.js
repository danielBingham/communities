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
import { NavLink, useInRouterContext } from 'react-router-dom'

import logo from '/assets/communities-logo.svg'
import marque from '/assets/communities-marque.svg'

import './CommunitiesLogo.css'

/**
 * The Communities logo, linking to the site's root.
 *
 * Inside the router the link navigates without reloading the app. The error
 * page (see /errors/ErrorBoundary) shows the logo outside of the router, where
 * a `NavLink` would crash, so there it's a plain link. That reloads the app,
 * which is what the error page needs: the app has crashed.
 *
 * @param {object} props
 * @param {string} [props.type] `logo` to always show the full logo, or
 * `marque` to always show the marque. Left out, it shows the logo on wide
 * screens and the marque on narrow ones.
 * @param {string} [props.className] Classes to add to the link.
 *
 * @returns {React.ReactElement}
 */
const CommunitiesLogo = function({ type, className }) {

    const isInRouter = useInRouterContext()

    let typeClass = 'communities-logo__responsive'
    if ( type === 'logo' ) {
        typeClass = 'communities-logo__always-logo'
    } else if ( type === 'marque' ) {
        typeClass = 'communities-logo__always-marque'
    }

    const linkClass = `communities-logo ${ typeClass } ${ className ? className : ''}`
    const images = (
        <>
            <img className="communities-logo__logo" src={logo} alt="" aria-hidden="true" /><img className="communities-logo__marque" src={marque} alt="" aria-hidden="true" />
        </>
    )

    if ( ! isInRouter ) {
        return (
            <a className={linkClass} href="/" aria-label="Communities">{ images }</a>
        )
    }

    return (
        <NavLink className={linkClass} to="/" aria-label="Communities">{ images }</NavLink>
    )

}

export default CommunitiesLogo
