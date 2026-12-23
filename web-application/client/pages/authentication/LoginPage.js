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
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'

import AboutFormPage from '/components/about/AboutFormPage'

import LoginForm from '/components/authentication/LoginForm'

/**
 * The login page.  Someone who's already logged in, or who's part way
 * through logging in, is sent to the home page.
 *
 * @returns {JSX.Element}
 */
const LoginPage = function(props) {

    const location = useLocation()

    const currentUser = useSelector((state) => state.authentication.currentUser)
    const pendingUserId = useSelector((state) => state.authentication.pendingUserId)

    const navigate = useNavigate()

    useEffect(function() {
        // Only redirect when they're on the actual login page. Otherwise, let
        // the layouts render the URL they are waiting at.
        if ( location.pathname === '/login' && ( currentUser || pendingUserId ) ) {
            navigate('/')
        }
    }, [ currentUser, pendingUserId ])

    return (
        <AboutFormPage id="login-page" title="Log in" subtitle="to Communities">
            <LoginForm />
        </AboutFormPage>
    )
}

export default LoginPage
