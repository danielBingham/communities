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
 * The WebSocket server, over real connections: which upgrade requests it takes,
 * and that nothing a client sends, before or after it connects, can take the
 * process down.  An error nothing catches in a listener fails the test run.
 ******************************************************************************/

// The package needs modules that only ship as ES modules, which Jest doesn't
// load.  These are all the socket server uses.
jest.mock('@communities/backend', () => ({
    Logger: jest.requireActual('@communities/backend/logger'),
    UserActivityTracker: jest.fn()
}))

const http = require('node:http')
const net = require('node:net')

const WebSocket = require('ws')

const { UserActivityTracker } = require('@communities/backend')

const { createWebSocketServer } = require('../../../server/wsServer')

const HOST = 'https://communities.example'
const USER = { id: 'a-user', username: 'a-user' }
const PROTOCOLS = [ 'wss', 'x-communities-platform', 'web' ]

describe('createWebSocketServer()', function() {

    let core = null
    let server = null
    let sockets = null

    // What the session parser does with the request, by default: finds a
    // logged in user's session.
    let parseSession = null

    beforeEach(async function() {
        const logger = { level: -1 }
        for(const level of [ 'error', 'warn', 'info', 'verbose', 'debug' ]) {
            logger[level] = jest.fn()
        }

        core = {
            logger: logger,
            config: {
                host: `${HOST}/`,
                wsHost: 'wss://communities.example/socket',
                session: { platformHeader: 'X-Communities-Platform', headerName: 'X-Communities-Auth' }
            },
            features: { has: () => false },
            events: {
                registerConnection: jest.fn(),
                unregisterConnection: jest.fn(),
                subscribe: jest.fn(),
                unsubscribe: jest.fn()
            }
        }

        parseSession = jest.fn((request, response, next) => {
            request.sessionID = 'a-session'
            request.session = { user: USER }
            next()
        })

        sockets = []
        server = http.createServer()
        createWebSocketServer(core, (...args) => parseSession(...args), server)
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    })

    afterEach(async function() {
        for(const socket of sockets) {
            socket.terminate()
        }
        await new Promise((resolve) => server.close(resolve))
    })

    /**
     * Send a hand-written upgrade request, for the ones a WebSocket client
     * wouldn't send.
     *
     * @param {string} target The request's target, such as `/socket`.
     * @param {string[]} [headers] Header lines to add to the usual ones.
     *
     * @returns {Promise<string>} The response's status line, or '' if the
     *  connection was closed without one.
     */
    const upgrade = async function(target, headers = []) {
        return await new Promise((resolve, reject) => {
            const socket = net.connect(server.address().port, '127.0.0.1')
            let response = ''
            socket.on('data', (data) => {
                response += data
                // It stays open if it was accepted.
                if ( response.startsWith('HTTP/1.1 101') ) {
                    socket.destroy()
                }
            })
            socket.on('error', reject)
            socket.on('close', () => resolve(response.split('\r\n')[0]))
            socket.write([
                `GET ${target} HTTP/1.1`, 'Host: communities.example', 'Connection: Upgrade', 'Upgrade: websocket',
                'Sec-WebSocket-Version: 13', 'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==', ...headers, '', ''
            ].join('\r\n'))
        })
    }

    /**
     * Connect a WebSocket.
     *
     * @param {Object} [options] The client's options, such as `origin`.
     *
     * @returns {Promise<WebSocket>} The open socket.
     */
    const connect = async function(options) {
        const socket = new WebSocket(`ws://127.0.0.1:${server.address().port}/socket`, PROTOCOLS, options)
        sockets.push(socket)
        await new Promise((resolve, reject) => {
            socket.once('open', resolve)
            socket.once('error', reject)
        })
        return socket
    }

    /**
     * Ping the server and wait for its Pong.  It answers in order, so by then
     * it has handled everything sent before.
     *
     * @param {WebSocket} socket The open socket.
     *
     * @returns {Promise<Object>} The Pong.
     */
    const ping = async function(socket) {
        return await new Promise((resolve) => {
            socket.once('message', (message) => resolve(JSON.parse(message)))
            socket.send(JSON.stringify({ entity: 'Ping' }))
        })
    }

    describe('Upgrade requests', function() {

        const PROTOCOL = `Sec-WebSocket-Protocol: ${PROTOCOLS.join(', ')}`
        const REFUSED = 'HTTP/1.1 400 Bad Request'

        it('Should refuse malformed requests, and go on serving', async function() {
            expect(await upgrade('/socket')).toBe(REFUSED)
            expect(await upgrade('//', [ PROTOCOL ])).toBe(REFUSED)
            expect(await upgrade('http://[', [ PROTOCOL ])).toBe(REFUSED)
            for(const protocol of [ 'other', 'wss, x-communities-auth', 'wss, x-communities-auth, %', 'wss, cookie, a',
                'wss, x-forwarded-for, 127.0.0.1', 'wss, __proto__, a', 'wss, x-communities-auth, a, X-Communities-Auth, b' ]) {
                expect(await upgrade('/socket', [ `Sec-WebSocket-Protocol: ${protocol}` ])).toBe(REFUSED)
            }
            expect(parseSession).not.toHaveBeenCalled()

            expect(await ping(await connect())).toEqual({ entity: 'Pong' })
        })

        it('Should close requests for any other path', async function() {
            expect(await upgrade('/other', [ PROTOCOL ])).toBe('')
        })

        it('Should set the smuggled headers for the session parser', async function() {
            await upgrade('/socket', [ 'Sec-WebSocket-Protocol: wss, X-Communities-Platform, ios, x-communities-auth, s%3Aa%2Cb' ])

            const { headers } = parseSession.mock.calls[0][0]
            expect(headers['x-communities-platform']).toBe('ios')
            expect(headers['x-communities-auth']).toBe('s:a,b')
            expect(headers['sec-websocket-protocol']).toBe('wss')
        })

        it('Should refuse a request that is not logged in', async function() {
            parseSession = (request, response, next) => { request.session = {}; next() }
            expect(await upgrade('/socket', [ PROTOCOL ])).toBe('HTTP/1.1 401 Unauthorized')
        })

        it("Should refuse a request when the session can't be loaded", async function() {
            const unavailable = 'HTTP/1.1 503 Service Unavailable'

            // The store answers later, outside the listener.
            parseSession = (request, response, next) => setImmediate(() => next(new Error('No database.')))
            expect(await upgrade('/socket', [ PROTOCOL ])).toBe(unavailable)

            parseSession = (request, response, next) => setImmediate(next)
            expect(await upgrade('/socket', [ PROTOCOL ])).toBe(unavailable)

            parseSession = () => { throw new Error('Broken.') }
            expect(await upgrade('/socket', [ PROTOCOL ])).toBe('HTTP/1.1 500 Internal Server Error')
        })

        it('Should only take our own origins, and requests without one', async function() {
            for(const origin of [ HOST, 'capacitor://localhost', 'https://localhost' ]) {
                expect(await upgrade('/socket', [ PROTOCOL, `Origin: ${origin}` ])).toBe('HTTP/1.1 101 Switching Protocols')
            }
            expect(await upgrade('/socket', [ PROTOCOL ])).toBe('HTTP/1.1 101 Switching Protocols')

            parseSession.mockClear()
            for(const origin of [ 'https://evil.example', 'null', '', 'http://communities.example', `${HOST}.evil.example`,
                'https://sub.communities.example', `${HOST}:8443` ]) {
                expect(await upgrade('/socket', [ PROTOCOL, `Origin: ${origin}` ])).toBe('HTTP/1.1 403 Forbidden')
            }
            expect(parseSession).not.toHaveBeenCalled()
        })
    })

    describe('When the session ends', function() {

        /**
         * Get what the server registered for the last socket that connected.
         *
         * @returns {Object} `{ connectionId, connection }`
         */
        const getRegistered = function() {
            const [ userId, connectionId, connection ] = core.events.registerConnection.mock.lastCall
            expect(userId).toBe(USER.id)
            return { connectionId: connectionId, connection: connection }
        }

        it("Should register each connection with its session's id", async function() {
            await connect()
            expect(getRegistered().connection.sessionId).toBe('a-session')
        })

        it('Should close the socket, and stop tracking it straight away', async function() {
            const socket = await connect()
            const closed = new Promise((resolve) => socket.once('close', resolve))
            const { connectionId, connection } = getRegistered()

            connection.close()

            expect(core.events.unregisterConnection).toHaveBeenCalledWith(USER.id, connectionId)
            expect(await closed).toBe(1008)
        })

        it('Should ignore anything the client goes on sending', async function() {
            core.features.has = () => true
            const tracker = { connect: jest.fn(async () => {}), ping: jest.fn(async () => {}) }
            UserActivityTracker.mockImplementation(() => tracker)

            const socket = await connect()
            const closed = new Promise((resolve) => socket.once('close', resolve))
            const received = jest.fn()
            socket.on('message', received)

            // These are on their way when the server closes the socket.
            socket.send(JSON.stringify({ entity: 'Notification', action: 'subscribe', context: { action: 'create' } }))
            socket.send(JSON.stringify({ entity: 'Ping' }))
            getRegistered().connection.close()

            await closed
            expect(core.events.subscribe).not.toHaveBeenCalled()
            expect(tracker.ping).not.toHaveBeenCalled()
            expect(received).not.toHaveBeenCalled()
        })
    })

    describe('Messages', function() {

        it('Should pass subscribe and unsubscribe messages on to Events', async function() {
            const socket = await connect()
            const context = { action: 'create' }
            socket.send(JSON.stringify({ entity: 'Notification', action: 'subscribe', context: context }))
            socket.send(JSON.stringify({ entity: 'Notification', action: 'unsubscribe', context: context }))
            await ping(socket)

            for(const action of [ 'subscribe', 'unsubscribe' ]) {
                expect(core.events[action].mock.calls).toEqual([
                    [ USER.id, expect.any(String), { entity: 'Notification', action: action, context: context } ]
                ])
            }
        })

        it('Should ignore anything else, and stay open', async function() {
            const socket = await connect()
            for(const message of [ 'not json', '', 'null', '5', '"Ping"', '[]', '{}', '{"entity":"Ping","extra":1}',
                '{"action":"unregister"}', '{"entity":"Notification","action":"create"}' ]) {
                socket.send(message)
            }

            expect(await ping(socket)).toEqual({ entity: 'Pong' })
            expect(core.events.subscribe).not.toHaveBeenCalled()
            expect(core.events.unsubscribe).not.toHaveBeenCalled()
        })

        it('Should close a socket that sends too large a message', async function() {
            const socket = await connect()
            const closed = new Promise((resolve) => socket.once('close', resolve))
            socket.send('a'.repeat(16 * 1024 + 1))

            expect(await closed).toBe(1009)
            expect(await ping(await connect())).toEqual({ entity: 'Pong' })
        })

        it('Should close a socket that sends too many messages', async function() {
            const socket = await connect()
            const closed = new Promise((resolve) => socket.once('close', resolve))
            for(let count = 0; count < 700; count++) {
                socket.send(JSON.stringify({ entity: 'Notification', action: 'subscribe', context: { action: 'create' } }))
            }

            expect(await closed).toBe(1008)
            expect(core.events.subscribe).toHaveBeenCalledTimes(600)
        })
    })
})
