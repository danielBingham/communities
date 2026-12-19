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

import CommunitiesLogo from '/components/header/CommunitiesLogo'
import LoginForm from '/components/authentication/LoginForm'

import "./MobileWelcomeSplash.css"

/**
 * What the apps show someone who isn't logged in: the logo, and the login
 * form.
 *
 * @returns {JSX.Element}
 */
const MobileWelcomeSplash = function() {

    return (
        <div className="mobile-welcome-splash">
            <div className="mobile-welcome-splash__logo"><CommunitiesLogo type="logo" /></div>
            <div className="mobile-welcome-splash__login">
                <h1 className="mobile-welcome-splash__heading">Log in to Communities</h1>
                <LoginForm />
            </div>
            <div></div>
        </div>

    )

}

export default MobileWelcomeSplash
