/******************************************************************************
 *
 *    Communities -- Non-profit, cooperative social media
 *    Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *    This program is free software: you can redistribute it and/or modify
 *    it under the terms of the GNU Affero General Public License as published
 *    by the Free Software Foundation, either version 3 of the License, or
 *    (at your option) any later version.
 *
 *    This program is distributed in the hope that it will be useful,
 *    but WITHOUT ANY WARRANTY; without even the implied warranty of
 *    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.    See the
 *    GNU Affero General Public License for more details.
 *
 *    You should have received a copy of the GNU Affero General Public License
 *    along with this program.    If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/

const { STATUS_CODES } = require('node:http')

const { WebSocket, WebSocketServer } = require('ws')
const Uuid = require('uuid')

const { Logger, UserActivityTracker } = require('@communities/backend')

const { getAllowedOrigins } = require('./origins')

// ============ Limits ========================================================

// The largest message we'll accept, in bytes.  The client's are all under 1 KB,
// and `ws` allows 100 MB unless it's told otherwise.
const MAX_MESSAGE_SIZE = 16 * 1024

// How many messages a connection can send in a period.  The client sends a Ping
// every 30 seconds, and a few messages for each file it's uploading.
const MESSAGE_LIMIT = 600
const MESSAGE_PERIOD = 60 * 1000

// The WebSocket close code for breaking a server's rules, such as going on
// without a session.
const POLICY_VIOLATION = 1008

// ============ Activity Tracking =============================================
// Each connection records its user's activity (feat-292-mau-tracking): when
// it opens, and on the client's pings, throttled by UserActivityTracker.
//
// The tracking never writes the session.  `request.session` is a snapshot
// taken at the upgrade, and saving it would overwrite whatever has happened
// to the session since: a logout, a ban, a password change.

/**
 * Start an activity write without waiting for it, and log it if it fails.
 * The socket never waits on the database: the Pong goes out first, so a slow
 * write can't trip the client's keep-alive timeout, and a failed one can't
 * take down the process.
 *
 * @param {Logger} logger The connection's logger.
 * @param {Function} write Starts the write and returns its Promise.
 *
 * @returns {void}
 */
const recordActivity = function(logger, write) {
  write().catch((error) => {
    logger.error(`Failed to record user activity.`)
    logger.error(error)
  })
}

// ============ Refusing Connections ==========================================
// Anyone can send an upgrade request, logged in or not, and an error that
// escapes the 'upgrade' listener takes the whole process down.  So the checks
// below throw an UpgradeError, and the listener answers with its status.

class UpgradeError extends Error {
  /**
   * @param {number} status The HTTP status to refuse the connection with.
   * @param {string} message Why, for our logs.  The client doesn't see it.
   * @param {Object} [options] Error's options, such as `cause`.
   */
  constructor(status, message, options) {
    super(message, options)
    this.status = status
  }
}

/**
 * Refuse an upgrade request: log why, answer with an HTTP error, and close the
 * connection.
 *
 * @param {Logger} logger The logger.
 * @param {Socket} httpSocket The request's socket.
 * @param {Error} error What went wrong.  Anything but an UpgradeError is a
 * mistake of ours, and a 500.
 *
 * @returns {void}
 */
const refuseUpgrade = function(logger, httpSocket, error) {
  const status = error instanceof UpgradeError ? error.status : 500
  if ( status >= 500 ) {
    logger.error(`WebSocket Upgrade Failed: `, error)
  } else {
    logger.warn(`WebSocket Upgrade Refused: ${status} ${error.message}`)
  }

  if ( httpSocket.destroyed ) {
    return
  }

  httpSocket.once('finish', () => httpSocket.destroy())
  httpSocket.end(`HTTP/1.1 ${status} ${STATUS_CODES[status]}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`)
}

/**
 * Check that an upgrade request comes from one of our own clients.
 *
 * Browsers let any site open a WebSocket to any other, and send the user's
 * cookies with it: CORS doesn't apply.  Without this, a site a user visits
 * could open a socket as them and read their notifications.
 *
 * Browsers always send an `Origin`, and pages can't change it, so a request
 * without one isn't from a browser, and has no user's cookies to misuse.  The
 * integration tests connect that way.
 *
 * @param {IncomingMessage} request The upgrade request.
 * @param {string[]} allowedOrigins From getAllowedOrigins().
 *
 * @returns {void}
 *
 * @throws {UpgradeError} When it comes from anywhere else.
 */
const checkOrigin = function(request, allowedOrigins) {
  const origin = request.headers.origin
  if ( origin !== undefined && ! allowedOrigins.includes(origin) ) {
    throw new UpgradeError(403, `Origin not allowed.`)
  }
}

// ============ Header Smuggling ==============================================
// We have to smuggle our custom headers in through the Sec-WebSocket-Protocol
// header, since the WebSocket API doesn't give us any way to set custom headers.
//
// Both the Auth header and the Platform header are sent through this single
// header: `wss, <name>, <value>, <name>, <value>`. We then parse them out, set
// them on the request object, and remove them from the protocol header.

// The only protocol we use, and always the first one the client sends.
const PROTOCOL = 'wss'

/**
 * Unpack the headers smuggled in an upgrade request's Sec-WebSocket-Protocol
 * header, and set them on the request.
 *
 * @param {IncomingMessage} request The upgrade request, which is changed.
 * @param {string[]} allowedHeaders The headers that can be smuggled, in lower
 * case.  Any others are refused, so that a client can't set the ones we or the
 * proxies in front of us rely on.
 *
 * @returns {void}
 *
 * @throws {UpgradeError} When the header is missing or malformed.
 */
const parseProtocolHeader = function(request, allowedHeaders) {
  const protocolsHeader = request.headers['sec-websocket-protocol']
  if ( typeof protocolsHeader !== 'string' ) {
    throw new UpgradeError(400, `Missing the protocol header.`)
  }

  const [ protocol, ...smuggledHeaders ] = protocolsHeader.split(',').map((s) => s.trim())
  if ( protocol !== PROTOCOL ) {
    throw new UpgradeError(400, `Unrecognized protocol.`)
  }

  if ( smuggledHeaders.length % 2 !== 0 ) {
    throw new UpgradeError(400, `A smuggled header is missing its value.`)
  }

  const seen = new Set()
  for(let index = 0; index < smuggledHeaders.length; index=index+2) {
    const header = smuggledHeaders[index].toLowerCase()
    if ( ! allowedHeaders.includes(header) || seen.has(header) ) {
      throw new UpgradeError(400, `Unrecognized or repeated smuggled header.`)
    }
    seen.add(header)

    let value = null
    try {
      value = decodeURIComponent(smuggledHeaders[index+1])
    } catch (error) {
      throw new UpgradeError(400, `A smuggled header's value isn't encoded correctly.`)
    }

    request.headers[header] = value
    request.headersDistinct[header] = [ value ]

    request.rawHeaders.push(header)
    request.rawHeaders.push(value)
  }

  // Remove the Protocols header.
  request.headers['sec-websocket-protocol'] = protocol
  request.headersDistinct['sec-websocket-protocol'] = protocol
  for(let index = 0; index < request.rawHeaders.length; index++) {
    if ( request.rawHeaders[index]?.toLowerCase() === 'sec-websocket-protocol' ) {
      request.rawHeaders[index+1] = protocol
    }
  }
}

/**
 * Create the WebSocket server, and have it take the HTTP server's upgrade
 * requests for `/socket`.
 *
 * @param {Core} core The core.
 * @param {Function} sessionParser The session middleware, from
 * createSessionParser().
 * @param {Server} httpServer The HTTP server.
 *
 * @returns {WebSocketServer}
 */
const createWebSocketServer = function(core, sessionParser, httpServer) {
  core.logger.info(`Initializing the Web Socket Server...`)
  const webSocketServer = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_SIZE })

  const allowedOrigins = getAllowedOrigins(core)
  const allowedHeaders = [ core.config.session.platformHeader, core.config.session.headerName ]
    .map((header) => header.toLowerCase())

  const errorListener = function(error) {
    core.logger.error(`Socket error: `)
    core.logger.error(error)
  }

  webSocketServer.on('connection', function(socket, request) {
    // Listen for errors before anything else: one nothing's listening for, such
    // as a message over MAX_MESSAGE_SIZE, takes the whole process down.
    socket.on('error', errorListener)

    try {
      const currentUser = request.session.user
      const connectionId = Uuid.v4()
      const logger = new Logger(core.logger.level, currentUser?.username, connectionId)

      if ( ! currentUser ) {
        logger.warn(`Unauthenticated user opened a socket connection.`)
        socket.close()
        return
      }

      logger.info(`Socket connection established.`)

      const activityTracker = new UserActivityTracker(core, currentUser.id)
      if ( core.features.has('feat-292-mau-tracking') ) {
        recordActivity(logger, () => activityTracker.connect())
      }

      let messageCount = 0
      let periodStart = Date.now()

      socket.on('message', (message) => {
        try {
          // Messages that have already arrived are still delivered after we
          // close the socket, and so are any the client sends before it
          // finishes closing its end.
          if ( socket.readyState !== WebSocket.OPEN ) {
            return
          }

          if ( Date.now() - periodStart > MESSAGE_PERIOD ) {
            messageCount = 0
            periodStart = Date.now()
          }

          messageCount += 1
          if ( messageCount > MESSAGE_LIMIT ) {
            logger.warn(`Closing a socket that sent more than ${MESSAGE_LIMIT} messages in ${MESSAGE_PERIOD / 1000} seconds.`)
            socket.close(POLICY_VIOLATION)
            return
          }

          let event = null
          try {
            event = JSON.parse(message)
          } catch (error) {
            logger.warn(`Refused a message that isn't JSON.`)
            return
          }

          if ( event?.entity === 'Ping' && Object.keys(event).length === 1 ) {
            socket.send(JSON.stringify({ entity: 'Pong' }))

            if ( core.features.has('feat-292-mau-tracking') ) {
              recordActivity(logger, () => activityTracker.ping())
            }
          } else if ( event?.action === 'subscribe' ) {
            core.events.subscribe(currentUser.id, connectionId, event)
          } else if ( event?.action === 'unsubscribe' ) {
            core.events.unsubscribe(currentUser.id, connectionId, event)
          } else {
            logger.warn(`Refused an unrecognized message.`)
          }
        } catch (error) {
          logger.error(error)
        }
      })

      core.events.registerConnection(currentUser.id, connectionId, {
        sessionId: request.sessionID,
        send: (event) => {
          try {
            socket.send(JSON.stringify(event))
          } catch (error) {
            logger.error(`Failed to send registration response: `, error)
          }
        },
        // The session ended (see AuthenticationEvents).  Stop sending events
        // now, rather than when the socket has finished closing: `ws` waits up
        // to 30 seconds for the client to close its end.
        close: () => {
          logger.info(`Closing a socket whose session has ended.`)
          core.events.unregisterConnection(currentUser.id, connectionId)
          socket.close(POLICY_VIOLATION)
        }
      })

      socket.on('close', () => {
        logger.info(`Closing socket connection.`)
        core.events.unregisterConnection(currentUser.id, connectionId)
      })
    } catch (error) {
      core.logger.error(error)
      socket.terminate()
    }
  })

  httpServer.on('upgrade', function(request, httpSocket, head) {
    httpSocket.on('error', errorListener)

    try {
      core.logger.verbose(`<<<<<<<<< UPGRADE /socket\n Headers: %O`, request.headers)

      if ( ! URL.canParse(request.url, core.config.wsHost) ) {
        throw new UpgradeError(400, `Invalid URL.`)
      }

      const { pathname } = new URL(request.url, core.config.wsHost)
      if ( pathname !== '/socket') {
        httpSocket.destroy()
        return
      }

      checkOrigin(request, allowedOrigins)
      parseProtocolHeader(request, allowedHeaders)

      sessionParser(request, {}, (error) => {
        // This is called once the session has loaded, after the listener has
        // returned, so the outer try can't catch what it throws.
        try {
          // The session parser passes on errors from the session store, and
          // leaves the session unset when the store is disconnected.
          if ( error || ! request.session ) {
            throw new UpgradeError(503, `Couldn't load the session.`, { cause: error })
          }

          if ( ! request.session.user ) {
            throw new UpgradeError(401, `Unauthenticated request.`)
          }

          webSocketServer.handleUpgrade(request, httpSocket, head, function(socket) {
            httpSocket.removeListener('error', errorListener)
            webSocketServer.emit('connection', socket, request)
          })
        } catch (error) {
          refuseUpgrade(core.logger, httpSocket, error)
        }
      })
    } catch (error) {
      refuseUpgrade(core.logger, httpSocket, error)
    }
  })

  return webSocketServer
}

module.exports = {
  createWebSocketServer: createWebSocketServer
}
