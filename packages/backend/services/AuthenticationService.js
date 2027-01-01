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
const bcrypt = require('bcrypt');

const ServiceError = require('../errors/ServiceError')

const UserDAO = require('../daos/UserDAO')
const FileDAO = require('../daos/FileDAO')

// How many wrong passwords in a row an account can have before we stop checking
// them, until 15 minutes after the last.
const MAX_FAILED_ATTEMPTS = 10

module.exports = class AuthenticationService {

    constructor(core) {
        this.core = core

        this.database = core.database
        this.logger = core.logger

        this.userDAO = new UserDAO(core)
        this.fileDAO = new FileDAO(core)
    }

    /**
     * Returns the hash password.
     *
     * THIS IS A SYNCHRONOUS METHOD.
     */
    hashPassword(password) {
        return bcrypt.hashSync(password, 10);
    }

    /**
     * Checks a password against the hash.
     *
     * THIS IS A SYNCHRONUS MEHTOD.
     */
    checkPassword(password, hash) {
        return bcrypt.compareSync(password, hash);
    }

    /**
     *
     */
    async getSessionForUserId(id ) {
        const results = await this.userDAO.selectUsers({
            where: 'users.id=$1',
            params: [id],
            fields: 'all'
        })

        if ( results.list.length <= 0) {
            throw new ServiceError('no-user', 'Failed to get full record for authenticated user!')
        }

        const user = results.dictionary[id]

        let file = null
        if ( user.fileId !== null ) {
            file = await this.fileDAO.getFileById(user.fileId)
        }

        return {
            user: user,
            file: file
        }
    }

    /**
     * Check a user's email and password.
     *
     * An account only has so many wrong passwords in a row before we stop
     * checking them for a while. Each attempt is counted before its password
     * is checked, in one statement, so that attempts made at the same time
     * count each other. The right password clears the count.
     *
     * @param {Object} credentials
     * @param {string} credentials.email
     * @param {string} credentials.password
     *
     * @returns {Promise<string>} The user's id.
     *
     * @throws {ServiceError} When they're wrong, or can't be checked. Its type
     * says why, which mustn't reach whoever is logging in: it would tell them
     * whether the account exists.
     */
    async authenticateUser(credentials) {
        /*************************************************************
         * To authenticate the user we need to check the following things:
         *
         * 1. Their email is attached to a user record in the database.
         * 2. Their email is only attached to one user record in the database.
         * 3. They have a password set.
         * 4. The submitted credentials include a password.
         * 5. They are not currently in authentication timeout (10 failed attempts, until 15 minutes after the last).
         * 6. The passwords match.
         *
         * **********************************************************/

        const sql = 'select id, password, status from users where email = $1'

        const results = await this.database.query(
            sql,
            [ credentials.email ]
        )


        // 1. Their email is attached to a user record in the database.
        if ( results.rows.length <= 0) {
            throw new ServiceError('no-user', `No users exist with email ${credentials.email}.`)
        }

        // 2. Their email is only attached to one user record in the database.
        if (results.rows.length > 1 ) {
            throw new ServiceError('multiple-users', `Multiple users found for email ${credentials.email}.`)
        }

        if ( results.rows[0].status === 'banned' ) {
            throw new ServiceError('banned', `The user for email ${credentials.email} has been banned.`)
        }

        // 3. They have a password set.
        if ( ! results.rows[0].password || results.rows[0].password.trim().length <= 0) {
            throw new ServiceError('no-user-password', `User(${credentials.email}) doesn't have a password set.`)
        }

        // 4. The submitted credentials include a password.
        if ( ! credentials.password || credentials.password.trim().length <= 0 ) {
            throw new ServiceError('no-credential-password', `User(${credentials.email}) attempted to login with no password.`)
        }

        const userMatch = results.rows[0]

        // 5. They are not currently in authentication timeout. Count this
        // attempt, unless they are.
        const attempt = await this.database.query(`
            UPDATE users
                SET failed_authentication_attempts = CASE
                        WHEN last_authentication_attempt_date > now() - interval '15 minutes'
                            THEN COALESCE(failed_authentication_attempts, 0) + 1
                        ELSE 1
                    END,
                    last_authentication_attempt_date = now()
                WHERE id = $1 AND (
                    COALESCE(failed_authentication_attempts, 0) < $2
                    OR last_authentication_attempt_date IS NULL
                    OR last_authentication_attempt_date <= now() - interval '15 minutes'
                )
                RETURNING id
        `, [ userMatch.id, MAX_FAILED_ATTEMPTS ])

        if ( attempt.rows.length <= 0 ) {
            throw new ServiceError('authentication-timeout', `Too many failed log in attempts.  Please wait 15 minutes.`)
        }

        // 6. The passwords match.
        const passwords_match = this.checkPassword(credentials.password, userMatch.password)
        if (passwords_match !== true) {
            throw new ServiceError('authentication-failed', `Failed login for email ${credentials.email}.`)
        }

        await this.database.query(`UPDATE users SET failed_authentication_attempts = 0, last_authentication_attempt_date = now() WHERE id = $1`, [ userMatch.id])

        return userMatch.id
    }
}
