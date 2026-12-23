import * as shared from '@communities/shared'
const { lib, validation } = shared

/**
 * Validate an email.
 */
export const validateEmail = function(email) {
    const errors = []

    const validationErrors = validation.User.validateEmail(email)
    if ( validationErrors.length > 0 ) {
        for(const error of validationErrors) {
            errors.push(error.message)
        }
    }

    return errors
}

/**
 * Validate a User's name.
 */
export const validateName = function(name, required) {
    const errors = []

    if ( required && ( name === null || name === undefined || name.length <= 0 )) {
        errors.push('Name is required!')
    } 

    if ( name.length > 512 ) {
        errors.push('Name is too long. Limit is 512 characters.')
    } 

    return errors
}

/**
 * Validate a User's username, as they're choosing it.  Doesn't check whether
 * it's taken: only the server can.
 *
 * @param {string} username The username to validate.
 * @param {boolean} [required=false] Whether it's an error to leave it empty.
 *
 * @returns {string[]} What's wrong with it, to show the user.  Empty when it's
 * valid.
 */
export const validateUsername = function(username, required) {
    const errors = []

    if ( required && ( username === null || username === undefined || username.length == 0 )) {
        errors.push('Username is required!')
    } 

    if ( username.length > 512 ) {
        errors.push('Username is too long. Limit is 512 characters.')
    }         

    if ( username.match(/^[a-zA-Z][a-zA-Z0-9\-_]+$/) === null ) {
        errors.push(`Username must start with a letter, be at least 2 characters long, and only contain letters, numbers, -, or _.`)
    }

    if ( lib.usernames.isReservedUsername(username) ) {
        errors.push('That username is reserved.  Please choose another.')
    }

    return errors
}

export const validatePassword = function(password, required) {
    const errors = []

    if ( required && ( password === null || password === undefined || password.length == 0 )) {
        errors.push('Password is required!')
    } 

    if ( password.length < 12 ) {
        errors.push('Your password is too short.  Please choose a password at least 12 characters in length.')
    } 

    if ( password.length > 256 ) {
        errors.push('Your password is too long. Limit is 256 characters.')
    } 

    return errors
}

export const validateAbout = function(about, required) {
    const errors = []

    if ( required && (about === null || about === undefined || about.length === 0 ) ) {
        errors.push('About is required.')
    }

    if ( about.length > 250 ) {
        errors.push('About is too long.  Limit is 250 characters.')
    }

    return errors
}
