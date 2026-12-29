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

const SessionService = require('../services/SessionService')

/**
 * Closes socket connections when the session they were opened with ends.
 *
 * A socket reads its session once, when it connects, so nothing else would
 * tell it that the session is gone.  Each web application instance has one of
 * these, and closes its own connections:
 *
 * - On an Authentication:delete event, which SessionService triggers whenever
 *   it deletes a session.
 * - When the events subscriber reconnects to Redis.  Redis doesn't keep
 *   pub/sub messages, so an event triggered while the subscriber was
 *   disconnected never arrives.  Instead, it checks for the sessions of every
 *   connection it has open.
 */
module.exports = class AuthenticationEvents {

    /**
     * @param {Core} core   Needs `database`, `events` and `logger`.
     */
    constructor(core) {
        this.core = core
        this.sessionService = new SessionService(core)

        this.core.events.registerHandler('Authentication', [ 'delete' ], (event) => {
            return this.handle(event)
        })

        this.core.events.registerReconnectHandler(() => {
            this.closeEndedSessions()
        })
    }

    /**
     * Handle an event from the events system.  Clients can't subscribe to
     * Authentication events (see SUBSCRIPTION_SCHEMAS in events.js), and
     * they're never sent to one.
     *
     * @param {Object} event    The event.
     *
     * @returns {boolean} Whether the event was one this handles.
     */
    handle(event) {
        if ( event.action === 'unregister' ) {
            // There are no subscriptions to clean up.
            return true
        } else if ( event.action === 'delete' ) {
            this.delete(event)
            return true
        }

        return false
    }

    /**
     * Close the connections of the sessions an Authentication:delete event says
     * were deleted.
     *
     * @param {Object} event    The event.
     * @param {uuid} event.audience The user whose sessions were deleted.
     * @param {Object} [event.context]  Which of their sessions.  All of them,
     *  if it names neither of these.
     * @param {string} [event.context.sessionId]    Only this one.
     * @param {string} [event.context.exceptSessionId]  All but this one.
     *
     * @returns {void}
     */
    delete(event) {
        const context = event.context ?? {}

        let sessionId = null
        let exceptSessionId = null

        if ( 'sessionId' in context && context.sessionId !== null && context.sessionId !== undefined ) {
            sessionId = context.sessionId
        }
        if ( 'exceptSessionId' in context && context.exceptSessionId !== null && context.exceptSessionId !== undefined) {
            exceptSessionId = context.exceptSessionId
        }

        this.core.events.closeUserConnections(event.audience, (id) => {
            // If we were given a sessionId, only end that one.
            if ( sessionId !== null) {
                return id === sessionId
            }
            // If we're given exceptSessionId, end all the sessions except that one.
            else if ( exceptSessionId !== null ) {
                return id !== exceptSessionId
            }

            // Otherwise, end all sessions attached to the userId in event.audience.
            return true
        })
    }

    /**
     * Close every connection on this instance whose session has ended, by
     * looking for the sessions in the database.
     *
     * If it can't look, it closes them all, rather than leave one open that
     * should have been closed.  Clients reconnect on their own, and connecting
     * checks the session.
     *
     * @returns {Promise<void>} It handles its own errors.
     */
    async closeEndedSessions() {
        const sessionIds = this.core.events.getConnectedSessionIds()
        if ( sessionIds.length === 0 ) {
            return
        }

        let active = new Set()
        try {
            active = new Set(await this.sessionService.getActiveSessionIds(sessionIds))
        } catch (error) {
            this.core.logger.error(`Failed to check the sessions of the open sockets. Closing them all: `, error)
        }

        // Leave any that connected while we were looking: they've just had
        // their session checked, and it wasn't one we looked for.
        const ended = new Set(sessionIds.filter((id) => ! active.has(id)))
        this.core.events.closeConnections((id) => ended.has(id))
    }
}
