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

/**
 * Reads and ends users' sessions.
 *
 * End a session through this service, and not with `request.session.destroy()`
 * or `request.session.regenerate()`: its sockets have to be closed too, on
 * whichever instances they're connected to, and those don't do that.  Each
 * method here that ends sessions triggers an Authentication:delete event once
 * they're gone, and AuthenticationEvents closes the sockets.
 */
module.exports = class SessionService {

    /**
     * @param {Core} core   Needs `database`, `events` and `logger`.
     */
    constructor(core) {
        this.core = core
    }

    async getSessions(userId) {
        const results = await this.core.database.query(`
            SELECT sid, sess FROM session
                WHERE (sess #>> '{user,id}')::uuid = $1
        `, [ userId ])

        let sessions = []
        if ( results.rows.length > 0 ) {
            for(const row of results.rows) {
                sessions.push({
                    id: row.sid,
                    data: row.sess
                })
            }
        }

        return sessions
    }

    /**
     * Find out which of some sessions are still active: neither deleted nor
     * expired.
     *
     * @param {string[]} sessionIds The ids of the sessions to look for.
     *
     * @returns {Promise<string[]>} The ids of the ones that are.
     */
    async getActiveSessionIds(sessionIds) {
        const results = await this.core.database.query(`
            SELECT sid FROM session WHERE sid = ANY($1) AND expire >= now()
        `, [ sessionIds ])

        return results.rows.map((row) => row.sid)
    }

    async setSession(session) {
        const results = await this.core.database.query(`
            UPDATE session SET sess = $1 WHERE sid = $2
        `, [ session.data, session.id])

        if ( results.rowCount <= 0 ) {
            throw new Error('Failed to update session!')
        }
    }

    /**
     * Log a user out everywhere: delete all their sessions, and close their
     * sockets.
     *
     * @param {uuid} userId The user's id.
     *
     * @returns {Promise<void>}
     */
    async deleteSessionsForUser(userId) {
        await this.core.database.query(`
            DELETE FROM session WHERE sess->'user'->>'id' = $1
        `, [ userId ])

        await this.announceDeletion(userId, {})
    }

    /**
     * Log a user out everywhere else: delete all their sessions but one, and
     * close those sessions' sockets.
     *
     * @param {uuid} userId The user's id.
     * @param {string} sessionId    The id of the session to keep.
     *
     * @returns {Promise<void>}
     */
    async deleteSessionsForUserExcept(userId, sessionId) {
        await this.core.database.query(`
            DELETE FROM session WHERE sess->'user'->>'id' = $1 AND session.sid != $2
        `, [ userId, sessionId ])

        await this.announceDeletion(userId, { exceptSessionId: sessionId })
    }

    /**
     * Delete a request's session, leaving the request without one, and close
     * the session's sockets.
     *
     * @param {Request} request The Express request.
     *
     * @returns {Promise<void>}
     */
    async destroySession(request) {
        await this.endSession(request, 'destroy')
    }

    /**
     * Replace a request's session with a new, empty one, and close the old
     * one's sockets.  Logs out whoever was logged in.
     *
     * @param {Request} request The Express request.
     *
     * @returns {Promise<void>}
     */
    async resetSession(request) {
        await this.endSession(request, 'regenerate')
    }

    /**
     * End a request's session, for destroySession() and resetSession().
     *
     * @param {Request} request The Express request.
     * @param {string} method   The method of its session to end it with:
     *  'destroy' or 'regenerate'.
     *
     * @returns {Promise<void>}
     */
    async endSession(request, method) {
        // Both methods take these off the request.
        const userId = request.session.user?.id
        const sessionId = request.sessionID

        await new Promise((resolve, reject) => {
            request.session[method]((error) => {
                if ( error ) {
                    this.core.logger.error(`Failed to ${method} session: `, error)
                    reject(error)
                } else {
                    resolve()
                }
            })
        })

        // Only a logged in session can have opened a socket.
        if ( userId ) {
            await this.announceDeletion(userId, { sessionId: sessionId })
        }
    }

    /**
     * Tell every instance that some of a user's sessions were deleted, so that
     * they close those sessions' sockets.  Call it once they're deleted: a
     * client reconnects as soon as its socket closes, and mustn't find its old
     * session still there.
     *
     * The sessions are already gone whatever happens here, so this logs a
     * failure rather than throwing it.  If Redis was unreachable, each instance
     * checks its sockets' sessions when its events subscriber reconnects.
     *
     * @param {uuid} userId     The user whose sessions they were.
     * @param {Object} context  Which ones.  See AuthenticationEvents.delete().
     *
     * @returns {Promise<void>}
     */
    async announceDeletion(userId, context) {
        try {
            await this.core.events.trigger(userId, 'Authentication', 'delete', context)
        } catch (error) {
            this.core.logger.error(`Failed to publish Authentication:delete for User(${userId}). `
                + `Their sockets may still be open: `, error)
        }
    }

    /**
     * Replace a request's session with a new one, which keeps nothing but the
     * CSRF token, and close the old one's sockets.  Do this whenever who a
     * session is logged in as changes, so that an id from before can't be used
     * after.
     *
     * @param {Request} request The Express request.
     *
     * @returns {Promise<void>}
     */
    async regenerateSession(request) {
        // Translate their csrf to the new session so that they don't have to
        // refresh and pull a new one.  If we don't do this, they'll get an
        // "authenticated" error which will trigger a redirect to the homepage
        // and a full refresh.
        //
        // The alternative is to generate a new CSRF Token, but in that case we
        // need some way to get it to the front end and they'll probably get a
        // CSRF mismatch error.
        //
        // TECHDEBT  We probably need a better way to handle this.
        const csrfToken = request.session.csrfToken
        await this.resetSession(request)
        request.session.csrfToken = csrfToken
    }
}
