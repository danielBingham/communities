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

const { schema } = require('@communities/shared')

/**
 * The entities a client can subscribe to over its socket, and the schema for
 * the context of each one's subscriptions.  Anything that isn't here is
 * refused, including entities with handlers of their own that aren't for
 * clients, like Feature.
 */
const SUBSCRIPTION_SCHEMAS = Object.assign(Object.create(null), {
    Job: new schema.JobUpdateSubscriptionSchema(),
    Notification: new schema.NotificationCreateSubscriptionSchema()
})

/**
 * The fields of a subscription message.  The client sends `audience`, and
 * installed versions of the apps will go on sending it, so it has to be
 * allowed, but it isn't used: a subscription is always the connection's own
 * user's.
 */
const SUBSCRIPTION_FIELDS = [ 'entity', 'action', 'audience', 'context' ]

/**
 * Whether a value parsed from JSON is an object, rather than null, an array
 * or a primitive.
 *
 * @param {*} value The value.
 *
 * @returns {boolean}
 */
const isObject = function(value) {
    return value !== null && typeof value === 'object' && ! Array.isArray(value)
}

module.exports = class Events {

    constructor(redis, logger) {
        this.redis = redis
        this.subscriber = this.redis.duplicate()

        this.logger = logger

        /**
         * A dictionary of event subscriptions organized by Entity and action.  Each Entity
         * controls how it manages subscriptions, since a subscription may
         * depend on elements specific to that entity (such as its id).
         *
         * The top layer of the map is gauranteed to be Entity.  Below that you
         * will have to check each entity's Event handler to determine how that
         * entity organizes its subscriptions.
         */
        this.subscriptions = Object.create(null)

        /**
         * A dictionary tracking users and their connections.  See
         * registerConnection() for what each connection is.
         *
         * Structure:
         *
         * [userId]: {
         *   [connectionId]: { sessionId, send(), close() },
         *   [connectionId]: { sessionId, send(), close() }
         * }
         */
        this.connections = Object.create(null)

        /**
         * A Dictionary of event handlers by Entity.  Handlers are registered by the Entity Controllers.
         *
         * Structure:
         *
         * [Entity]: handler()
         */
        this.handlers = Object.create(null)

        /**
         * Functions to call each time the subscriber reconnects to Redis.
         * See registerReconnectHandler().
         */
        this.reconnectHandlers = []

        /**
         * Whether the subscriber has subscribed to the events channel. Each
         * time it's ready after that, it has reconnected.
         */
        this.subscribed = false
    }

    async initialize() {
        this.subscriber.on('error', (error) => {
            this.logger.error(error)
        })

        // node-redis emits 'ready' each time the subscriber connects: when
        // it first connects, and each time it reconnects, once it has
        // subscribed again to the channels it was subscribed to.
        this.subscriber.on('ready', () => {
            if ( this.subscribed ) {
                this.handleReconnect()
            }
        })

        await this.subscriber.connect()

        await this.subscriber.subscribe('communities:events', (message, channel) =>  {
            const event = JSON.parse(message)
            this.handleEvent(event)
        })
        this.subscribed = true
    }

    /**
     * Stop listening for other instances' events, and close the subscriber's
     * connection. Core.shutdown() closes the publishing connection, which
     * Events shares with the rest of the core.
     */
    async shutdown() {
        await this.subscriber.close()
    }

    /**
     * Get subscriptions for an entity and action.
     */
    getSubscriptions(entity, action) {
        if ( ! (entity in this.subscriptions ) ) {
            this.logger.error(`Missing subscriptions for '${entity}'.  Did you remember to register the handler?`)
            return
        }

        if ( action === undefined || action === null ) {
            return this.subscriptions[entity]
        }

        if ( ! (action in this.subscriptions[entity]) ) {
            this.logger.error(`Missing subscriptions for '${action}'.  Did you remember to register that action?`)
            return
        }

        return this.subscriptions[entity][action]
    }

    /**
     * Register an event handler to handle any events recieved over the Pub/Sub
     * connection.
     *
     * The handlers have the responsibility of performing any actions necessary
     * on this instance for the connections registered on this instance.
     * (Sessions are shared across instances through database backing, but web
     * socket connections are not.)
     *
     * The handler also has the responsibility of parsing the `action` out of
     * the event and directing it appropriately.
     *
     * @param {string} entity       The entity to register a handler for (eg.
     *  Notification)
     * @param {string[]} actions    An array containing one more or actions
     *  that handler supports.  All events for the entity will be sent to the
     *  handler, and it's up to the handler to parse out the actions.
     *  However, we want to know what actions are supported so that we can
     *  register subscriptions appropriately.
     * @param {function} handler    The handler function for the event,
     *  responsible for directing and dispatching the event in this instance and
     *  to this instance's registered connections.
     */
    registerHandler(entity, actions, handler) {
        this.handlers[entity] = handler

        this.subscriptions[entity] = Object.create(null)
        for(const action of actions) {
            this.subscriptions[entity][action] = Object.create(null)
        }
    }

    /**
     * Register a function to call each time the subscriber reconnects to
     * Redis.
     *
     * Redis doesn't keep pub/sub messages: each event reaches only the
     * subscribers connected when it's published. So when the subscriber
     * loses its connection, any event published before it reconnects never
     * reaches this instance. A handler that keeps something in step with
     * events can register here to catch up on what it missed, by reloading
     * it from the database, say.
     *
     * Handlers are called once the subscriber is listening again, so any
     * event published after a handler is called still arrives.
     *
     * @param {function} handler Called with no arguments. What it returns is
     *  ignored, so it should handle its own errors, including asynchronous
     *  ones.
     */
    registerReconnectHandler(handler) {
        this.reconnectHandlers.push(handler)
    }

    /**
     * Call the reconnect handlers. Linked to the subscriber's 'ready' event
     * in initialize().
     */
    handleReconnect() {
        this.logger.warn(`The events subscriber reconnected to Redis. Events published `
            + `while it was disconnected didn't reach this instance.`)

        for (const handler of this.reconnectHandlers) {
            // Called from node-redis's 'ready' event, so a handler that
            // throws mustn't stop the others or reach node-redis.
            try {
                handler()
            } catch (error) {
                this.logger.error(`A reconnect handler failed: `, error)
            }
        }
    }

    /**
     * Send an event to a particular user frontend session through a particular
     * websocket connection.
     *
     * Each connectionId corresponds to a single socket connection which
     * corresponds to a single user device or browser session. This sends an
     * event to that device or browser.
     *
     * @param {uuid} userId     The User.id of the user we want to send the event to.
     * @param {uuid} connectionId The uuid of the socket connection we're
     *  sending the event to.
     * @param {object} event    The event we're sending over the connection.
     */
    sendEventToUserConnection(userId, connectionId, event) {
        if ( ! (userId in this.connections ) ) {
            this.logger.error(`Attempt to send an event to a user with no connections.`)
            return
        }

        if ( ! (connectionId in this.connections[userId] ) ) {
            this.logger.error(`Attempt to send an event to a non-existent connection.`)
            return
        }

        const connection = this.connections[userId][connectionId]
        // Don't send the audience.
        connection.send({
            entity: event.entity,
            action: event.action,
            context: event.context,
            options: event.options
        })
    }

    /**
     * Forward an event to its Entity's handler.
     *
     * Events are primarily handled by their Entity's handlers, since they
     * might need to organize subscriptions in ways specific to that entity.
     *
     * This method is linked directly to the Pub/Sub subscription to handle
     * events as they come out of Pub/Sub.
     *
     * @param {object} event    The event that needs to be handled.
     **/
    handleEvent(event) {
        if ( event.entity in this.handlers ) {
            if ( event.entity in this.subscriptions ) {
                const handler = this.handlers[event.entity]
                const handled = handler(event)
                if ( ! handled ) {
                    this.logger.error(`Unhandled Event(${event.entity}:${event.action})`)
                    return
                }
            }
        }
    }

    /**
     * Check a message asking to subscribe or unsubscribe, and copy out what we
     * use of it.  The message comes straight from the client, so nothing in it
     * can be trusted, and anything we don't recognize is refused.
     *
     * Refusals are logged as warnings, without the values the client sent:
     * they're the client's mistake rather than ours, and anyone who's logged
     * in can cause as many as they like.
     *
     * TECHDEBT We need to overhaul the entire event / socket / real time
     * system.  This covers validating user input in the mean time.
     *
     * @param {*} event         The message, as parsed from JSON.
     * @param {string} action   The action it has to have: 'subscribe' or
     *  'unsubscribe'.
     *
     * @returns {Object|null} A new event, `{ entity, action, context }`, or
     *  null when the message was refused.
     */
    cleanSubscription(event, action) {
        if ( ! isObject(event) ) {
            this.logger.warn(`Refused to ${action}: the message isn't an object.`)
            return null
        }

        if ( Object.keys(event).some((field) => ! SUBSCRIPTION_FIELDS.includes(field)) ) {
            this.logger.warn(`Refused to ${action}: the message has unrecognized fields.`)
            return null
        }

        if ( event.action !== action ) {
            this.logger.warn(`Refused to ${action}: the message has the wrong action.`)
            return null
        }

        // Check the type too: `in` would take [ 'Job' ] for 'Job'.
        if ( typeof event.entity !== 'string' || ! (event.entity in SUBSCRIPTION_SCHEMAS) ) {
            this.logger.warn(`Refused to ${action}: unrecognized entity.`)
            return null
        }

        if ( ! isObject(event.context) ) {
            this.logger.warn(`Refused to ${action} for ${event.entity}: the context is missing or isn't an object.`)
            return null
        }

        const contextSchema = SUBSCRIPTION_SCHEMAS[event.entity]
        if ( Object.keys(event.context).some((field) => ! Object.hasOwn(contextSchema.properties, field)) ) {
            this.logger.warn(`Refused to ${action} for ${event.entity}: the context has unrecognized fields.`)
            return null
        }

        const context = contextSchema.clean(event.context)
        const errors = contextSchema.validate(context)
        if ( errors.all.length > 0 ) {
            this.logger.warn(`Refused to ${action} for ${event.entity}: ${errors.all.map((error) => error.type).join(', ')}.`)
            return null
        }

        return { entity: event.entity, action: action, context: context }
    }

    /**
     * Subscribe a user and connection to an event. Mostly forwards the
     * subscription to the handler for the Event's Entity which then handles
     * the subscription.  This is because different Entities will need to
     * organize their subscriptions in different ways.
     *
     * @param {uuid} userId         The id of the user we're subscribing.
     * @param {uuid} connectionId   The id of the websocket connection.
     * @param {object} event        The subscription event, which contains the
     *  action being subscribed to in context.  It's the client's message, and
     *  is checked by cleanSubscription().
     */
    subscribe(userId, connectionId, event) {

        if ( ! (userId in this.connections )) {
            this.logger.error(`Attempt to subscribe a user who isn't listening!`)
            return
        }

        if ( ! (connectionId in this.connections[userId])) {
            this.logger.error(`Attempt to subscribe a connection that isn't listening!`)
            return
        }

        event = this.cleanSubscription(event, 'subscribe')
        if ( event === null ) {
            return
        }

        event.context.userId = userId
        event.context.connectionId = connectionId

        if (event.entity in this.handlers ) {
            const handler = this.handlers[event.entity]
            const handled = handler(event)
            if ( ! handled ) {
                this.logger.error(`Unhandled Event(${event.entity}:${event.action})`)
                return
            }
        }

        const confirmEvent = { ...event }
        confirmEvent.action = 'confirmSubscription'

        this.sendEventToUserConnection(userId, connectionId, confirmEvent)
    }

    /**
     * Unsubscribe a user's connection from an event it subscribed to with
     * subscribe().
     *
     * @param {uuid} userId         The id of the user we're unsubscribing.
     * @param {uuid} connectionId   The id of the websocket connection.
     * @param {object} event        The client's message, which is the same as
     *  the one it subscribed with but for its action.  It's checked by
     *  cleanSubscription().
     * @param {object} [options]
     * @param {boolean} [options.skipConfirmation=false] Don't send the client
     *  a confirmation.
     */
    unsubscribe(userId, connectionId, event, options) {
        options = options || {}
        if ( ! (userId in this.connections )) {
            this.logger.error(`Attempt to unsubscribe a user who isn't listening!`)
            return
        }

        if ( ! (connectionId in this.connections[userId])) {
            this.logger.error(`Attempt to unsubscribe a connection that isn't listening!`)
            return
        }

        event = this.cleanSubscription(event, 'unsubscribe')
        if ( event === null ) {
            return
        }

        event.context.userId = userId
        event.context.connectionId = connectionId

        if (event.entity in this.handlers ) {
            const handler = this.handlers[event.entity]
            const handled = handler(event)
            if ( ! handled ) {
                this.logger.error(`Unhandled Event(${event.entity}:${event.action})`)
                return
            }
        }

        if ( options?.skipConfirmation !== true ) {
            const confirmEvent = { ...event }
            confirmEvent.action = 'confirmUnsubscription'
            this.sendEventToUserConnection(userId, connectionId, confirmEvent)
        }
    }

    /**
     * Start tracking a user's socket connection, so that events can be sent to
     * it, and it can be closed when the session it was opened with ends.
     *
     * @param {uuid} userId         The id of the connection's user.
     * @param {uuid} connectionId   The id of the connection.
     * @param {Object} connection
     * @param {string} connection.sessionId The id of the session it was opened
     *  with.  Never sent to a client or logged.
     * @param {Function} connection.send    Sends the event it's given to the
     *  client.
     * @param {Function} connection.close   Closes the connection.  It should
     *  call unregisterConnection() straight away, rather than when the socket
     *  has finished closing.
     *
     * @returns {void}
     */
    registerConnection(userId, connectionId, connection) {
        if ( ! (userId in this.connections) ) {
            this.connections[userId] = Object.create(null)
        }

        this.connections[userId][connectionId] = connection
    }

    /**
     * Get the ids of the sessions that this instance's open connections were
     * opened with.
     *
     * @returns {string[]} Without duplicates.
     */
    getConnectedSessionIds() {
        const sessionIds = new Set()
        for(const connections of Object.values(this.connections)) {
            for(const connection of Object.values(connections)) {
                sessionIds.add(connection.sessionId)
            }
        }
        return [ ...sessionIds ]
    }

    /**
     * Close a user's connections that were opened with a session that has
     * ended.  This only reaches this instance's connections: SessionService
     * triggers an Authentication:delete event to reach every instance's.
     *
     * @param {uuid} userId     The id of the user.
     * @param {Function} hasEnded   Given the id of the session a connection
     *  was opened with, returns whether that session has ended.
     *
     * @returns {void}
     */
    closeUserConnections(userId, hasEnded) {
        for(const connection of Object.values(this.connections[userId] ?? {})) {
            if ( ! hasEnded(connection.sessionId) ) {
                continue
            }

            // One that fails to close mustn't leave the rest open.
            try {
                connection.close()
            } catch (error) {
                this.logger.error(`Failed to close a connection whose session has ended: `, error)
            }
        }
    }

    /**
     * Close every connection on this instance that was opened with a session
     * that has ended.
     *
     * @param {Function} hasEnded   As for closeUserConnections().
     *
     * @returns {void}
     */
    closeConnections(hasEnded) {
        for(const userId of Object.keys(this.connections)) {
            this.closeUserConnections(userId, hasEnded)
        }
    }

    unregisterConnection(userId, connectionId) {
        const event = {
            action: 'unregister',
            context: {
                userId: userId,
                connectionId: connectionId
            }
        }
        for (const [entity, handler] of Object.entries(this.handlers)) {
            handler(event)
        }

        if ( userId in this.connections) {
            delete this.connections[userId][connectionId]
        }
    }

    /**
     * @param {string|string[]} audience A userId or an array of userIds to whom this event should be delivered.
     * @param {string} entity   An entity name from the Entity:action system.  Eg. User, Post, PostComment, etc
     * @param {string} action   An action from the Entity:action system.  Eg. create, update, view, query, delete
     * @param {object} context  An object with context for this event.
     * @param {object} options  An object with options settings.
     *
     * `audience`, `context`, and `options` will be passed on to handlers.
     */
    async trigger(audience, entity, action, context, options) {
        const event = {
            audience: audience,
            entity: entity,
            action: action,
            context: context,
            options: options
        }

        await this.redis.publish('communities:events', JSON.stringify(event))
    }
}
