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

const Events = require('../../events')
const AuthenticationEvents = require('../../events/AuthenticationEvents')

describe('AuthenticationEvents', function() {

    let core = null

    // Each connection's close(), by the name of the connection.
    let close = null

    /**
     * Register a connection which, like a real one, stops being tracked as
     * soon as it's closed.
     *
     * @param {string} userId
     * @param {string} connectionId
     * @param {string} sessionId
     *
     * @returns {void}
     */
    const connect = function(userId, connectionId, sessionId) {
        close[connectionId] = jest.fn(() => core.events.unregisterConnection(userId, connectionId))
        core.events.registerConnection(userId, connectionId, {
            sessionId: sessionId,
            send: jest.fn(),
            close: close[connectionId]
        })
    }

    /**
     * Get the connections that have been closed.
     *
     * @returns {string[]} Their ids.
     */
    const closed = function() {
        return Object.keys(close).filter((connectionId) => close[connectionId].mock.calls.length > 0)
    }

    beforeEach(function() {
        const logger = { error: jest.fn(), warn: jest.fn(), info: jest.fn() }
        core = {
            logger: logger,
            database: { query: jest.fn() },
            events: new Events({ duplicate: () => ({}) }, logger)
        }
        new AuthenticationEvents(core)

        // User one has two tabs open in one session, and is logged in on
        // another device.
        close = {}
        connect('one', 'one-tab', 'session-1')
        connect('one', 'one-other-tab', 'session-1')
        connect('one', 'one-device', 'session-2')
        connect('two', 'two-tab', 'session-3')
    })

    describe('On Authentication:delete', function() {

        /**
         * Deliver an event the way the subscriber does.
         *
         * @param {string} [audience]
         * @param {Object} [context]
         *
         * @returns {void}
         */
        const deliver = function(audience, context) {
            const message = JSON.stringify({ audience: audience, entity: 'Authentication', action: 'delete', context: context })
            core.events.handleEvent(JSON.parse(message))
        }

        it("Should close only the deleted session's connections", function() {
            deliver('one', { sessionId: 'session-1' })
            expect(closed()).toEqual([ 'one-tab', 'one-other-tab' ])
        })

        it("Should close all of the user's connections but the kept session's", function() {
            deliver('one', { exceptSessionId: 'session-1' })
            expect(closed()).toEqual([ 'one-device' ])
        })

        it("Should close all of the user's connections when every session was deleted", function() {
            deliver('one', {})
            expect(closed()).toEqual([ 'one-tab', 'one-other-tab', 'one-device' ])
        })

        it("Should not close anything for another user's session, no user, or one who isn't connected", function() {
            deliver('two', { sessionId: 'session-1' })
            deliver(undefined, {})
            deliver('three', {})
            expect(closed()).toEqual([])
        })

        it('Should close the rest when one fails to close', function() {
            close['one-tab'].mockImplementation(() => { throw new Error('Nope.') })
            deliver('one', {})
            expect(closed()).toEqual([ 'one-tab', 'one-other-tab', 'one-device' ])
            expect(core.logger.error).toHaveBeenCalledTimes(1)
        })

        it('Should handle the event without logging an error', function() {
            deliver('one', { sessionId: 'session-1' })
            expect(core.logger.error).not.toHaveBeenCalled()
        })
    })

    describe('When the subscriber reconnects to Redis', function() {

        /**
         * Reconnect, and wait for the handlers to finish.
         *
         * @returns {Promise<void>}
         */
        const reconnect = async function() {
            core.events.handleReconnect()
            await new Promise((resolve) => setImmediate(resolve))
        }

        it('Should close the connections whose sessions are gone', async function() {
            core.database.query.mockResolvedValue({ rows: [ { sid: 'session-2' } ] })

            await reconnect()

            expect(core.database.query).toHaveBeenCalledTimes(1)
            expect(core.database.query.mock.calls[0][1]).toEqual([ [ 'session-1', 'session-2', 'session-3' ] ])
            expect(closed()).toEqual([ 'one-tab', 'one-other-tab', 'two-tab' ])
        })

        it('Should leave a connection that opens while it checks', async function() {
            core.database.query.mockImplementation(async () => {
                connect('two', 'two-new-tab', 'session-4')
                return { rows: [] }
            })

            await reconnect()

            expect(closed()).toEqual([ 'one-tab', 'one-other-tab', 'one-device', 'two-tab' ])
        })

        it("Should close every connection when it can't check", async function() {
            core.database.query.mockRejectedValue(new Error('No database.'))

            await reconnect()

            expect(closed()).toEqual([ 'one-tab', 'one-other-tab', 'one-device', 'two-tab' ])
        })

        it('Should not query when nothing is connected', async function() {
            for(const connectionId of Object.keys(close)) {
                close[connectionId]()
            }

            await reconnect()

            expect(core.database.query).not.toHaveBeenCalled()
        })
    })
})
