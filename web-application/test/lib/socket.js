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
 * Opening the WebSocket (`/socket`) as a test session, the way the mobile
 * apps do: the platform and auth headers packed into the protocols, since a
 * WebSocket can't send headers (see `web-application/server/wsServer.js`).
 *
 * Uses Node's built-in WebSocket client, so it needs no dependency.  The
 * socket's URL is WS_HOST when it's set, and otherwise `/socket` on
 * API_ROOT's host, with `wss:` for `https:`.
 ******************************************************************************/

const { refuseProduction } = require('./production')
const { API_ROOT } = require('./fetchEndpoint')

/**
 * The socket's URL, from WS_HOST or API_ROOT.
 *
 * @returns {string} Such as `wss://localhost:3000/socket`.
 */
const getSocketUrl = function() {
    if ( process.env.WS_HOST ) {
        return process.env.WS_HOST
    }

    const url = new URL('/socket', API_ROOT)
    url.protocol = url.protocol === 'http:' ? 'ws:' : 'wss:'
    return url.href
}

/**
 * Open a socket as `session`'s user, and wait for it to open.  The server
 * records the user's activity when it does.
 *
 * @param {Object} session The session, from loginAs() or initialize().
 *
 * @returns {Promise<WebSocket>} The open socket.  Close it with closeSocket().
 *
 * @throws {Error} When the socket fails to open, as it does for a session
 * that isn't logged in.
 */
const openSocket = async function(session) {
    const url = getSocketUrl()
    refuseProduction(url, 'The socket URL')

    const protocols = [
        'wss',
        'x-communities-platform', 'test',
        'x-communities-auth', encodeURIComponent(session.auth)
    ]

    // Browsers send an Origin with the handshake, and webpack's dev server
    // (6.1+) refuses a proxied WebSocket without a same-origin one. Node's
    // WebSocket doesn't send one unless asked, so send the page's.
    const origin = new URL(API_ROOT).origin
    const socket = new WebSocket(url, { protocols: protocols, headers: { Origin: origin } })
    await new Promise((resolve, reject) => {
        socket.addEventListener('open', () => resolve(), { once: true })
        socket.addEventListener('error', (event) => {
            reject(new Error(`The socket failed to open: ${event.message ?? event.error?.message ?? 'unknown error'}`))
        }, { once: true })
    })
    return socket
}

/**
 * Send a Ping, as the client does every 30 seconds, and wait for the Pong.
 *
 * @param {WebSocket} socket An open socket, from openSocket().
 * @param {number} [timeout=5000] How long to wait for the Pong, in milliseconds.
 *
 * @returns {Promise<void>}
 *
 * @throws {Error} When no Pong comes back in time.
 */
const ping = async function(socket, timeout = 5000) {
    await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            socket.removeEventListener('message', listener)
            reject(new Error(`No Pong within ${timeout}ms.`))
        }, timeout)

        const listener = function(event) {
            const message = JSON.parse(event.data)
            if ( message.entity === 'Pong' ) {
                clearTimeout(timer)
                socket.removeEventListener('message', listener)
                resolve()
            }
        }

        socket.addEventListener('message', listener)
        socket.send(JSON.stringify({ entity: 'Ping' }))
    })
}

/**
 * Close a socket and wait for it to finish closing.  Does nothing to a
 * socket that's already closed.
 *
 * @param {WebSocket} socket The socket, from openSocket().
 *
 * @returns {Promise<void>}
 */
const closeSocket = async function(socket) {
    if ( ! socket || socket.readyState === WebSocket.CLOSED ) {
        return
    }

    await new Promise((resolve) => {
        socket.addEventListener('close', () => resolve(), { once: true })
        socket.close()
    })
}

/**
 * Wait for the server to close a socket, as it does when the session the
 * socket was opened with ends.  To check that a socket has been left open,
 * ping() it instead.
 *
 * @param {WebSocket} socket The socket, from openSocket().
 * @param {number} [timeout=5000] How long to wait, in milliseconds.
 *
 * @returns {Promise<void>}
 *
 * @throws {Error} When it's still open after that.
 */
const waitForClose = async function(socket, timeout = 5000) {
    if ( socket.readyState === WebSocket.CLOSED ) {
        return
    }

    await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            socket.removeEventListener('close', listener)
            reject(new Error(`The socket was still open after ${timeout}ms.`))
        }, timeout)

        const listener = function() {
            clearTimeout(timer)
            resolve()
        }

        socket.addEventListener('close', listener, { once: true })
    })
}

module.exports = {
    getSocketUrl: getSocketUrl,
    openSocket: openSocket,
    ping: ping,
    waitForClose: waitForClose,
    closeSocket: closeSocket
}
