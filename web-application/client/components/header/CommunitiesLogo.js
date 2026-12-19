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

import logo from '/assets/communities-logo.svg'
import marque from '/assets/communities-marque.svg'

import './CommunitiesLogo.css'

const CommunitiesLogo = function({ type, className }) {

    let typeClass = 'communities-logo__responsive'
    if ( type === 'logo' ) {
        typeClass = 'communities-logo__always-logo'
    } else if ( type === 'marque' ) {
        typeClass = 'communities-logo__always-marque'
    }

    return (
        <NavLink className={`communities-logo ${ typeClass } ${ className ? className : ''}`} to="/" aria-label="Communities">
            <img className="communities-logo__logo" src={logo} alt="" aria-hidden="true" /><img className="communities-logo__marque" src={marque} alt="" aria-hidden="true" />
        </NavLink>
    )

}

export default CommunitiesLogo
