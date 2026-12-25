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
/******************************************************************************
 *      TestController
 *
 * Creates and deletes the users the integration and end-to-end tests log in
 * as. Each suite creates the users it needs when it starts and deletes them
 * when it ends (see test/lib/testUsers.js), so nothing is seeded ahead of time
 * and no password is kept in the repository.
 *
 * It can create the accounts registration can't: confirmed without an email,
 * banned, invited, a site moderator or admin, with multi-factor
 * authentication on (with a real secret and recovery codes, which it hands
 * back), with a moderation of their profile, or with notices (the Terms of
 * Service, the welcome notice) already seen.
 *
 * LOCAL DEVELOPMENT AND STAGING ONLY. The router only loads it there, and
 * only when the configuration has a `test.secret`; it refuses to be
 * constructed for any other environment, or with a short secret. Every
 * request must also carry:
 *
 *   - the platform header set to 'test' (`X-Communities-Platform: test`), as
 *     the test suites' API requests do;
 *   - that secret in SECRET_HEADER (`X-Communities-Test-Secret`). The
 *     platform header is no secret, and on staging these routes are on the
 *     internet.
 *
 * It only deletes users it could have created: their emails have to match
 * FIXTURE_EMAIL, which POST requires.
 ******************************************************************************/
const crypto = require('node:crypto')

const { generateSecret } = require('otplib')

const {
    AuthenticationService,
    EncryptionService,
    MultifactorAuthenticationService,
    NotificationWorker,
    SessionService,

    UserDAO
} = require('@communities/backend')

const BaseController = require('./BaseController')
const ControllerError = require('../errors/ControllerError')

// The only environments this controller may be loaded in.
const ENVIRONMENTS = [ 'development', 'staging' ]

// The value the platform header must have.
const TEST_PLATFORM = 'test'

// The header that carries the configuration's `test.secret`, and the
// shortest secret it accepts.
const SECRET_HEADER = 'X-Communities-Test-Secret'
const MINIMUM_SECRET_LENGTH = 32

// Every fixture's email, so DELETE can tell a fixture from a real account.
// Mailinator accepts anything, so whatever email a test run causes goes
// somewhere harmless.
const FIXTURE_EMAIL = /^communities-test-[a-z0-9-]+@mailinator\.com$/

// Registration's rule (ValidationService), lower case as registration stores it.
const USERNAME = /^[a-z][a-z0-9\-_]+$/

const STATUSES = [ 'confirmed', 'unconfirmed', 'invited', 'banned' ]
const SITE_ROLES = [ 'user', 'moderator', 'admin' ]
const MULTIFACTOR_STATES = [ 'disabled', 'enabled' ]
const SITE_MODERATION_STATUSES = [ 'flagged', 'approved', 'rejected' ]

// The notices a fixture can start with already seen, as the client records
// them in `users.notices`: `termsOfService` once the Terms of Service are
// accepted (until then, the client sends a user to
// /accept-terms-of-service), and `welcomeNotice` once the welcome modal is
// closed.
const NOTICES = [ 'termsOfService', 'welcomeNotice' ]

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// The test runs generate their passwords; this only stops a weak one.
const MINIMUM_PASSWORD_LENGTH = 16

module.exports = class TestController extends BaseController {

    /**
     * Whether this controller may be loaded for the environment, the
     * configuration's `environment`.
     */
    static isAvailableIn(environment) {
        return ENVIRONMENTS.includes(environment)
    }

    constructor(core) {
        super(core)

        if ( ! TestController.isAvailableIn(core.config.environment) ) {
            throw new Error(`TestController is only for ${ENVIRONMENTS.join(' and ')}, `
                + `never '${core.config.environment}'.`)
        }

        // The shared secret every request must carry.
        const secret = core.config.test?.secret
        if ( typeof secret !== 'string' || secret.length < MINIMUM_SECRET_LENGTH ) {
            throw new Error(`TestController needs a test.secret of at least ${MINIMUM_SECRET_LENGTH} `
                + `characters in the configuration.`)
        }

        // Compared as digests, so the comparison takes the same time
        // whatever the request sends.
        this.secretDigest = crypto.createHash('sha256').update(secret).digest()

        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.auth = new AuthenticationService(core)
        this.encryptionService = new EncryptionService(core)
        this.multifactorAuthenticationService = new MultifactorAuthenticationService(core)
        this.sessionService = new SessionService(core)

        this.userDAO = new UserDAO(core)
    }

    /**
     * Refuse any request that doesn't come from the integration tests: it
     * needs the test platform header and the shared secret.
     */
    checkRequest(request) {
        const platform = request.get(this.config.session.platformHeader)
        if ( platform !== TEST_PLATFORM ) {
            throw new ControllerError(403, 'not-authorized',
                `${request.method} ${request.originalUrl} without the '${TEST_PLATFORM}' platform header.`,
                `Only the integration tests may manage test fixtures.`)
        }

        const secret = request.get(SECRET_HEADER)
        const matches = typeof secret === 'string'
            && crypto.timingSafeEqual(crypto.createHash('sha256').update(secret).digest(), this.secretDigest)
        if ( ! matches ) {
            throw new ControllerError(403, 'not-authorized',
                `${request.method} ${request.originalUrl} with ${secret === undefined ? 'no' : 'the wrong'} test secret.`,
                `Only the integration tests may manage test fixtures.`)
        }
    }

    /**
     * The settings every fixture starts with: only web notifications (email,
     * desktop and mobile off for every notification), and no 'info' or
     * 'announcement' posts in the feed, so the post tests start from a blank
     * slate.
     */
    fixtureSettings() {
        const notifications = {}
        for (const type of NotificationWorker.notifications) {
            notifications[type] = { web: true, email: false, desktop: false, mobile: false }
        }
        return { notifications: notifications, showInfo: false, showAnnouncements: false }
    }

    /**
     * Check a POST /test/user body and fill in its defaults.
     *
     * @return {Object} The fixture to create.
     */
    validateFixture(body) {
        const errors = []

        if ( body === null || typeof body !== 'object' || Array.isArray(body) ) {
            throw new ControllerError(400, 'invalid',
                `POST /test/user with a body that isn't a single object.`,
                `Send one fixture as a JSON object.`)
        }

        const fixture = {
            name: body.name,
            username: body.username,
            email: body.email,
            password: body.password,
            status: body.status ?? 'confirmed',
            siteRole: body.siteRole ?? 'user',
            multifactor: body.multifactor ?? 'disabled',
            siteModeration: body.siteModeration ?? null,
            notices: body.notices ?? {}
        }

        if ( typeof fixture.name !== 'string' || fixture.name.trim() === '' ) {
            errors.push(`'name' is required.`)
        }
        if ( typeof fixture.username !== 'string' || ! USERNAME.test(fixture.username) ) {
            errors.push(`'username' must be lower case letters, numbers, '-' and '_', starting with a letter.`)
        }
        if ( typeof fixture.email !== 'string' || ! FIXTURE_EMAIL.test(fixture.email) ) {
            errors.push(`'email' must look like communities-test-<anything>@mailinator.com.`)
        }
        if ( ! STATUSES.includes(fixture.status) ) {
            errors.push(`'status' must be one of: ${STATUSES.join(', ')}.`)
        }
        if ( ! SITE_ROLES.includes(fixture.siteRole) ) {
            errors.push(`'siteRole' must be one of: ${SITE_ROLES.join(', ')}.`)
        }
        if ( ! MULTIFACTOR_STATES.includes(fixture.multifactor) ) {
            errors.push(`'multifactor' must be one of: ${MULTIFACTOR_STATES.join(', ')}.`)
        }

        // An invited user hasn't chosen a password yet; everyone else has one.
        if ( fixture.status === 'invited' ) {
            if ( fixture.password !== undefined ) {
                errors.push(`An invited user has no password yet, so leave 'password' out.`)
            }
        } else if ( typeof fixture.password !== 'string' || fixture.password.length < MINIMUM_PASSWORD_LENGTH ) {
            errors.push(`'password' must be at least ${MINIMUM_PASSWORD_LENGTH} characters.`)
        }

        if ( fixture.siteModeration !== null ) {
            const moderation = fixture.siteModeration
            if ( typeof moderation !== 'object' || ! SITE_MODERATION_STATUSES.includes(moderation.status) ) {
                errors.push(`'siteModeration.status' must be one of: ${SITE_MODERATION_STATUSES.join(', ')}.`)
            }
            if ( typeof moderation?.flaggedBy !== 'string' || ! UUID.test(moderation.flaggedBy) ) {
                errors.push(`'siteModeration.flaggedBy' must be the id of the user who flagged the profile.`)
            }
        }

        if ( typeof fixture.notices !== 'object' || Array.isArray(fixture.notices) ) {
            errors.push(`'notices' must be an object.`)
        } else {
            for (const [ notice, seen ] of Object.entries(fixture.notices)) {
                if ( ! NOTICES.includes(notice) ) {
                    errors.push(`'notices.${notice}' isn't a notice; they're: ${NOTICES.join(', ')}.`)
                } else if ( typeof seen !== 'boolean' ) {
                    errors.push(`'notices.${notice}' must be true or false.`)
                }
            }
        }

        if ( errors.length > 0 ) {
            throw new ControllerError(400, 'invalid',
                `Invalid test fixture: ${errors.join(' ')}`,
                errors.join('\n'))
        }

        return fixture
    }

    /**
     * POST /test/user
     *
     * Create a test fixture user.
     *
     * @param {Object} request.body
     * @param {string} request.body.name
     * @param {string} request.body.username
     * @param {string} request.body.email   Must match FIXTURE_EMAIL.
     * @param {string} request.body.password    Required, except for an
     * invited user, who has none.
     * @param {string} request.body.status  (Optional) 'confirmed' (the
     * default), 'unconfirmed', 'invited' or 'banned'.
     * @param {string} request.body.siteRole    (Optional) 'user' (the
     * default), 'moderator' or 'admin'.
     * @param {string} request.body.multifactor (Optional) 'disabled' (the
     * default) or 'enabled'. Enabled, the user gets a TOTP secret and ten
     * recovery codes, as if they'd enrolled an authenticator app.
     * @param {Object} request.body.siteModeration  (Optional) A moderation of
     * the user's profile: `{ status, flaggedBy }`, where `status` is
     * 'flagged', 'approved' or 'rejected' and `flaggedBy` is a user's id.
     * @param {Object} request.body.notices (Optional) The notices the user
     * has already seen, as `users.notices` records them: any of
     * `termsOfService` and `welcomeNotice`, each true or false. None, by
     * default, as for a new account, which the client sends to accept the
     * Terms of Service before anything else.
     *
     * Responds 201 with `{ entity }`: the user, with every field. With
     * multi-factor authentication enabled, also `multifactorSecret` (the TOTP
     * secret, base32, for generating tokens) and `recoveryCodes` (ten,
     * single-use).
     */
    async postUser(request, response) {
        this.checkRequest(request)

        const fixture = this.validateFixture(request.body)

        const existing = await this.database.query(`
            SELECT id FROM users WHERE email = $1 OR username = $2
        `, [ fixture.email, fixture.username ])
        if ( existing.rows.length > 0 ) {
            throw new ControllerError(409, 'conflict',
                `Test fixture '${fixture.username}' conflicts with User(${existing.rows[0].id}).`,
                `A user with that email or username already exists.`)
        }

        if ( fixture.siteModeration !== null ) {
            const flagger = await this.database.query(`
                SELECT id FROM users WHERE id = $1
            `, [ fixture.siteModeration.flaggedBy ])
            if ( flagger.rows.length === 0 ) {
                throw new ControllerError(400, 'invalid',
                    `Test fixture '${fixture.username}' flagged by User(${fixture.siteModeration.flaggedBy}), who doesn't exist.`,
                    `'siteModeration.flaggedBy' must be the id of an existing user.`)
            }
        }

        // The user, their multi-factor secret and the moderation of their
        // profile, or none of them.
        const client = await this.database.connect()
        let userId = null
        let multifactorSecret = undefined
        try {
            await client.query('BEGIN')

            // Registration checks the birthdate but doesn't save it, hence NULL.
            const inserted = await client.query(`
                INSERT INTO users (
                    email, name, username, password, birthdate, status, site_role, settings,
                    authentication__multifactor_state, notices, created_date, updated_date
                ) VALUES ($1, $2, $3, $4, NULL, $5, $6, $7, $8, $9, now(), now())
                RETURNING id
            `, [
                fixture.email,
                fixture.name,
                fixture.username,
                fixture.password === undefined ? null : this.auth.hashPassword(fixture.password),
                fixture.status,
                fixture.siteRole,
                this.fixtureSettings(),
                fixture.multifactor,
                fixture.notices
            ])
            userId = inserted.rows[0].id

            // As MultifactorAuthenticationService.initialize() does it: the
            // secret is encrypted for this user, and only the column holds
            // it (UserDAO never selects it).
            if ( fixture.multifactor === 'enabled' ) {
                multifactorSecret = generateSecret()
                const encryptedSecret = await this.encryptionService.encrypt(multifactorSecret, userId, 'mfa', 'v1')
                await client.query(`
                    UPDATE users SET authentication__multifactor_secret = $1 WHERE id = $2
                `, [ encryptedSecret, userId ])
            }

            if ( fixture.siteModeration !== null ) {
                const moderation = await client.query(`
                    INSERT INTO site_moderation (user_id, status, user_profile_id, created_date, updated_date)
                        VALUES ($1, $2, $3, now(), now())
                    RETURNING id
                `, [ fixture.siteModeration.flaggedBy, fixture.siteModeration.status, userId ])

                await client.query(`
                    UPDATE users SET site_moderation_id = $1 WHERE id = $2
                `, [ moderation.rows[0].id, userId ])
            }

            await client.query('COMMIT')
        } catch (error) {
            await client.query('ROLLBACK')

            // Another request took the email or username since the check.
            if ( error.code === '23505' ) {
                throw new ControllerError(409, 'conflict',
                    `Test fixture '${fixture.username}' conflicts with an existing user: ${error.message}`,
                    `A user with that email or username already exists.`)
            }
            throw error
        } finally {
            client.release()
        }

        // The recovery codes go in through the service, which needs the user
        // committed. If it fails, take the user back out.
        let recoveryCodes = undefined
        if ( fixture.multifactor === 'enabled' ) {
            try {
                recoveryCodes = await this.multifactorAuthenticationService.generateRecoveryCodes(userId)
            } catch (error) {
                await this.userDAO.deleteUser({ id: userId })
                throw error
            }
        }

        const seen = Object.keys(fixture.notices).filter((notice) => fixture.notices[notice] === true)
        this.logger.info(`Created test fixture User(${userId}) '${fixture.username}': ${fixture.status}, `
            + `site ${fixture.siteRole}, multi-factor ${fixture.multifactor}`
            + `${fixture.siteModeration ? `, profile ${fixture.siteModeration.status}` : ''}`
            + `${seen.length > 0 ? `, seen ${seen.join(' and ')}` : ''}.`)

        const results = await this.userDAO.selectUsers({
            where: `users.id = $1`,
            params: [ userId ],
            fields: 'all'
        })

        response.status(201).json({
            entity: results.dictionary[userId],
            multifactorSecret: multifactorSecret,
            recoveryCodes: recoveryCodes
        })
    }

    /**
     * DELETE /test/user/:id
     *
     * Delete a test fixture user, and log out any sessions they have.
     * Refuses a user whose email doesn't match FIXTURE_EMAIL, so it can't
     * delete a real account.
     */
    async deleteUser(request, response) {
        this.checkRequest(request)

        const userId = request.params.id
        if ( ! UUID.test(userId) ) {
            throw new ControllerError(400, 'invalid',
                `DELETE /test/user/${userId}: not a user id.`,
                `That isn't a user id.`)
        }

        const results = await this.database.query(`
            SELECT email FROM users WHERE id = $1
        `, [ userId ])
        if ( results.rows.length === 0 ) {
            throw new ControllerError(404, 'not-found',
                `Attempt to delete test fixture User(${userId}), who doesn't exist.`,
                `There's no user with that id.`)
        }

        if ( ! FIXTURE_EMAIL.test(results.rows[0].email) ) {
            throw new ControllerError(403, 'not-authorized',
                `Attempt to delete User(${userId}) through the test fixtures, but they aren't one.`,
                `Only test fixtures can be deleted here.`)
        }

        await this.sessionService.deleteSessionsForUser(userId)
        await this.userDAO.deleteUser({ id: userId })

        this.logger.info(`Deleted test fixture User(${userId}).`)

        response.status(200).json(null)
    }
}
