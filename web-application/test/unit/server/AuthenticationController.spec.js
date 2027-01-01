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

// The backend's index loads modules jest can't (linkpeek is ESM-only), so
// stand in for it with just what the controller uses.
jest.mock('@communities/backend', () => {
    class ServiceError extends Error {
        constructor(type, message) {
            super(message)
            this.type = type
        }
    }

    return {
        ServiceError: ServiceError,
        Limiter: jest.requireActual('../../../../packages/backend/lib/Limiter'),
        AuthenticationService: class {
            constructor() {
                this.authenticateUser = jest.fn()
                this.getSessionForUserId = jest.fn(async (id) => ({ user: { id: id }, file: null }))
            }
        },
        EmailService: class {},
        MultifactorAuthenticationService: class {},
        SessionService: class {
            constructor() {
                this.regenerateSession = jest.fn()
            }
        },
        TokenService: class {},
        UserDAO: class {}
    }
})

const { ServiceError } = require('@communities/backend')

const FakeRedis = require('../../../../packages/backend/test/fixtures/FakeRedis')

const AuthenticationController = require('../../../server/controllers/AuthenticationController')

// How many failed logins an address can have in a minute.
const LIMIT = 15

describe('AuthenticationController.postAuthentication()', function() {

    const originalEnvironment = process.env.NODE_ENV

    let controller = null

    beforeEach(function() {
        jest.useFakeTimers()
        process.env.NODE_ENV = 'production'
        controller = new AuthenticationController({
            config: {},
            redis: new FakeRedis()
        })
        // The password says what's wrong with it: see logIn().
        controller.auth.authenticateUser.mockImplementation(async function({ password }) {
            if ( password !== null ) {
                throw new ServiceError(password, 'Refused.')
            }
            return 'a-user'
        })
    })

    afterEach(function() {
        jest.useRealTimers()
        process.env.NODE_ENV = originalEnvironment
    })

    /**
     * Try to log in.
     *
     * @param {string|null} failure The type of the error the password check
     * throws, or null for the right password.
     * @param {Object} [options]
     * @param {string} [options.ip]
     * @param {Object} [options.session]
     *
     * @returns {Promise<string|null>} The type of the error the controller
     * answers with, or null if it logs them in.
     */
    const logIn = async function(failure, { ip = '203.0.113.1', session = {} } = {}) {
        const response = { status: () => response, json: () => response }
        try {
            await controller.postAuthentication({
                ip: ip,
                session: session,
                body: { email: 'someone@example.com', password: failure },
                logger: { warn: jest.fn() },
                get: () => undefined
            }, response)
            return null
        } catch (error) {
            return error.type
        }
    }

    /**
     * Try to log in `count` times, one after another.
     *
     * @returns {Promise<string[]>} Each attempt's answer, from logIn().
     */
    const logInMany = async function(count, failure, options) {
        const answers = []
        for (let attempt = 0; attempt < count; attempt++) {
            answers.push(await logIn(failure, options))
        }
        return answers
    }

    it('Should refuse every login from an address that has had too many failures', async function() {
        expect(await logInMany(LIMIT, 'authentication-failed')).toEqual(Array(LIMIT).fill('authentication-failed'))

        expect(await logIn('authentication-failed')).toBe('too-many-failed-logins')
        expect(await logIn(null)).toBe('too-many-failed-logins')

        // Nobody else is refused, and it only lasts a minute.
        expect(await logIn(null, { ip: '203.0.113.2' })).toBeNull()
        jest.advanceTimersByTime(60 * 1000)
        expect(await logIn(null)).toBeNull()
    })

    it(`Shouldn't count logins that succeed, or let them clear the failures`, async function() {
        expect(await logInMany(LIMIT - 1, 'authentication-failed')).toHaveLength(LIMIT - 1)
        expect(await logInMany(100, null)).toEqual(Array(100).fill(null))

        expect(await logIn('authentication-failed')).toBe('authentication-failed')
        expect(await logIn(null)).toBe('too-many-failed-logins')
    })

    it('Should let everyone in when they all log in at once, if there have been fewer failures than the limit', async function() {
        await logInMany(LIMIT - 1, 'authentication-failed')
        expect(await Promise.all(Array.from({ length: 100 }, () => logIn(null)))).toEqual(Array(100).fill(null))
    })

    it('Should only say what came of so many failures when they are all made at once, and refuse a right password after them', async function() {
        // Its password is checked after theirs, though they all started together.
        let finishCheck = null
        controller.auth.authenticateUser.mockImplementationOnce(() => new Promise((resolve) => { finishCheck = () => resolve('a-user') }))
        const right = logIn(null)
        const answers = await Promise.all(Array.from({ length: 100 }, () => logIn('authentication-failed')))
        finishCheck()

        expect(answers.filter((answer) => answer === 'authentication-failed')).toHaveLength(LIMIT)
        expect(answers.filter((answer) => answer === 'too-many-failed-logins')).toHaveLength(100 - LIMIT)
        expect(await right).toBe('too-many-failed-logins')
    })

    it.each([ 'no-user', 'multiple-users', 'no-user-password', 'banned' ])(`Should count '%s', and give the same answer as for a wrong password`, async function(type) {
        expect(await logInMany(LIMIT, type)).toEqual(Array(LIMIT).fill('authentication-failed'))
        expect(await logIn(type)).toBe('too-many-failed-logins')
    })

    it.each([ 'authentication-timeout', 'no-credential-password' ])(`Shouldn't count '%s', when no password was checked`, async function(type) {
        await logInMany(LIMIT + 5, type)
        expect(await logIn(null)).toBeNull()
    })

    it(`Shouldn't count the tests' own logins, except in production`, async function() {
        const asTest = () => ({ session: { platform: 'test' } })

        process.env.NODE_ENV = 'staging'
        for (let attempt = 0; attempt < LIMIT + 5; attempt++) {
            expect(await logIn('authentication-failed', asTest())).toBe('authentication-failed')
        }

        process.env.NODE_ENV = 'production'
        for (let attempt = 0; attempt < LIMIT; attempt++) {
            await logIn('authentication-failed', asTest())
        }
        expect(await logIn('authentication-failed', asTest())).toBe('too-many-failed-logins')
    })

    it(`Should refuse someone who's logged in, without checking the password`, async function() {
        expect(await logIn(null, { session: { user: { id: 'another-user' } } })).toBe('logged-in')
        expect(controller.auth.authenticateUser).not.toHaveBeenCalled()
    })
})
