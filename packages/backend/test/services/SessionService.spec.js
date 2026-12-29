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

const SessionService = require('../../services/SessionService')

describe('SessionService', function() {

    let core = null
    let service = null

    // What was done, in order: 'delete' a session, or 'publish' the event.
    let order = null

    beforeEach(function() {
        order = []
        core = {
            logger: { error: jest.fn() },
            database: { query: jest.fn(async () => { order.push('delete') }) },
            events: { trigger: jest.fn(async () => { order.push('publish') }) }
        }
        service = new SessionService(core)
    })

    /**
     * Make a request with a session, which behaves as express-session's does.
     *
     * @param {Object} data The session's data, such as `{ user }`.
     * @param {Error} [error]   What ending the session fails with.
     *
     * @returns {Object} The request.
     */
    const createRequest = function(data, error) {
        const request = { sessionID: 'old-session' }
        request.session = {
            ...data,
            destroy: function(callback) {
                delete request.session
                order.push('delete')
                callback(error)
            },
            regenerate: function(callback) {
                request.sessionID = 'new-session'
                request.session = {}
                order.push('delete')
                callback(error)
            }
        }
        return request
    }

    describe("Deleting a user's sessions", function() {
        it('Should delete them all, and then say so', async function() {
            await service.deleteSessionsForUser('a-user')

            expect(core.events.trigger.mock.calls).toEqual([ [ 'a-user', 'Authentication', 'delete', {} ] ])
            expect(order).toEqual([ 'delete', 'publish' ])
        })

        it('Should delete all but one, and then say so', async function() {
            await service.deleteSessionsForUserExcept('a-user', 'kept-session')

            expect(core.events.trigger.mock.calls).toEqual([
                [ 'a-user', 'Authentication', 'delete', { exceptSessionId: 'kept-session' } ]
            ])
            expect(order).toEqual([ 'delete', 'publish' ])
        })
    })

    for(const method of [ 'destroySession', 'resetSession', 'regenerateSession' ]) {
        describe(`${method}()`, function() {
            it('Should end the old session, and then say so', async function() {
                await service[method](createRequest({ user: { id: 'a-user' } }))

                expect(core.events.trigger.mock.calls).toEqual([
                    [ 'a-user', 'Authentication', 'delete', { sessionId: 'old-session' } ]
                ])
                expect(order).toEqual([ 'delete', 'publish' ])
            })

            it('Should not say so when no one was logged in', async function() {
                await service[method](createRequest({}))

                expect(order).toEqual([ 'delete' ])
            })

            it("Should fail, without saying so, when the session can't be ended", async function() {
                const request = createRequest({ user: { id: 'a-user' } }, new Error('No database.'))

                await expect(service[method](request)).rejects.toThrow('No database.')
                expect(core.events.trigger).not.toHaveBeenCalled()
            })

            it("Should not fail when the event can't be published", async function() {
                core.events.trigger.mockRejectedValue(new Error('The client is closed'))

                await service[method](createRequest({ user: { id: 'a-user' } }))

                expect(core.logger.error).toHaveBeenCalledTimes(1)
            })
        })
    }

    describe('The new session', function() {
        it('Should keep only the CSRF token with regenerateSession()', async function() {
            const request = createRequest({ user: { id: 'a-user' }, csrfToken: 'a-token' })
            await service.regenerateSession(request)
            expect(request.session).toEqual({ csrfToken: 'a-token' })
        })

        it('Should be empty with resetSession()', async function() {
            const request = createRequest({ user: { id: 'a-user' }, csrfToken: 'a-token' })
            await service.resetSession(request)
            expect(request.session).toEqual({})
        })
    })
})
