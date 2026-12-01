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

const { WebSocketServer } = require('ws')
const Uuid = require('uuid')

const { Logger, UserActivityTracker } = require('@communities/backend')

// ============ Activity Tracking =============================================
// Each connection records its user's activity (feat-292-mau-tracking): when
// it opens, and on the client's pings, throttled by UserActivityTracker.
//
// The tracking never writes the session.  `request.session` is a snapshot
// taken at the upgrade, and saving it would overwrite whatever has happened
// to the session since: a logout, a ban, a password change.

/**
 * Whether activity tracking is on.  Socket messages don't pass through the
 * API's middleware, which loads the flags, so `core.features` is null until
 * this instance has served an API request.
 *
 * @param {Object} core The core.
 *
 * @returns {boolean} True when `feat-292-mau-tracking` is enabled.
 */
const isTrackingActivity = function(core) {
  return core.features?.has('feat-292-mau-tracking') === true
}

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

// ============ Header Smuggling ==============================================
// We have to smuggle our custom headers in through the Sec-WebSocket-Protocol
// header, since the WebSocket API doesn't give us any way to set custom headers.
//
// Both the Auth header and the Platform header are sent through this single
// header. We then parse them out, set them on the request object, and remove
// the protocol header.
const parseProtocolHeader = function(request) {
  const protocolsHeader = request.headers['sec-websocket-protocol']

  const smuggledHeaders = protocolsHeader.split(',').map((s) => s.trim())
  const protocol = smuggledHeaders.shift()
  for(let index = 0; index < smuggledHeaders.length-1; index=index+2) {
    const header = smuggledHeaders[index]
    const value = decodeURIComponent(smuggledHeaders[index+1])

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

const createWebSocketServer = function(core, sessionParser, httpServer) {
  core.logger.info(`Initializing the Web Socket Server...`)
  const webSocketServer = new WebSocketServer({ noServer: true })

  const errorListener = function(error) {
    core.logger.error(`Socket error: `)
    core.logger.error(error)
  }

  webSocketServer.on('connection', function(socket, request) {
    const currentUser = request.session.user
    const connectionId = Uuid.v4()
    const logger = new Logger(core.logger.level, currentUser?.username, connectionId)

    if ( ! currentUser ) {
      logger.warn(`Unauthenticated user opened a socket connection.`)
      socket.close()
      return
    }

    logger.info(`Socket connection established.`)

    const activityTracker = new UserActivityTracker(core, currentUser.id, request.session.platform)
    if ( isTrackingActivity(core) ) {
      recordActivity(logger, () => activityTracker.connect())
    }

    socket.on('error', (error) => {
      logger.error(error)
    })

    socket.on('message', (message) => {
      const event = JSON.parse(message)

      if ( event.entity === 'Ping' ) {
        socket.send(JSON.stringify({ entity: 'Pong' }))

        if ( isTrackingActivity(core) ) {
          recordActivity(logger, () => activityTracker.ping())
        }
      } else if ( event.action === 'subscribe' ) {
        core.events.subscribe(currentUser.id, connectionId, event)
      } else if ( event.action === 'unsubscribe' ) {
        core.events.unsubscribe(currentUser.id, connectionId, event)
      } else {
        logger.warn(`Unrecognized event recieved: %O`, event)
      }
    })

    core.events.registerConnection(currentUser.id, connectionId, (event) => {
      socket.send(JSON.stringify(event))
    })

    socket.on('close', () => {
      logger.info(`Closing socket connection.`)
      core.events.unregisterConnection(currentUser.id, connectionId)
    })
  })

  httpServer.on('upgrade', function(request, httpSocket, head) {
    core.logger.verbose(`<<<<<<<<< UPGRADE /socket\n Headers: %O`, request.headers)

    httpSocket.on('error', errorListener)

    const { pathname } = new URL(request.url, core.config.wsHost)

    if ( pathname === '/socket') {
      parseProtocolHeader(request)

      sessionParser(request, {}, () => {
        const currentUser = request.session.user
        if ( ! currentUser ) {
          core.logger.warn(`WebSocket Upgrade Failed: Unauthenticated request`)
          core.logger.verbose(`Headers: `, request.headers)
          core.logger.verbose(`Session: `, request.session)
          httpSocket.write('HTTP/1.1 401 Unauthorized\r\n\r\n')
          httpSocket.destroy()
          return
        }

        httpSocket.removeListener('error', errorListener)

        webSocketServer.handleUpgrade(request, httpSocket, head, function(socket) {
          webSocketServer.emit('connection', socket, request)
        })
      })
    } else {
      httpSocket.destroy()
    }
  })

  return webSocketServer
}

module.exports = {
  createWebSocketServer: createWebSocketServer
}
