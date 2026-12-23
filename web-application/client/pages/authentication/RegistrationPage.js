import React from 'react'

import AboutFormPage from '/components/about/AboutFormPage'

import RegistrationForm from '/components/authentication/RegistrationForm'

/**
 * The registration page, where someone signs up for an account.
 *
 * @returns {JSX.Element}
 */
const RegistrationPage = function(props) {
    return (
        <AboutFormPage id="registration-page" title="Sign up" subtitle="for Communities" width="wide">
            <RegistrationForm />
        </AboutFormPage>
    )

}

export default RegistrationPage
