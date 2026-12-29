const { EventEmitter } = require('node:events')

const Events = require('../events')

describe('Events', function() {

    /**
     * A stand-in for the node-redis subscriber. Like node-redis, it emits
     * 'ready' when it connects; reconnect() emits it again, as node-redis
     * does once it has subscribed again after reconnecting.
     */
    class FakeSubscriber extends EventEmitter {
        constructor() {
            super()
            this.listener = null
        }

        async connect() {
            this.emit('ready')
        }

        async subscribe(channel, listener) {
            this.listener = listener
        }

        reconnect() {
            this.emit('ready')
        }
    }

    let subscriber = null
    let logger = null
    let events = null

    beforeEach(async function() {
        subscriber = new FakeSubscriber()
        logger = { error: jest.fn(), warn: jest.fn(), info: jest.fn() }
        events = new Events({ duplicate: () => subscriber }, logger)
        await events.initialize()
    })

    describe('registerReconnectHandler()', function() {
        it('Should not call the handlers when the subscriber first connects', async function() {
            const handler = jest.fn()
            const fresh = new Events({ duplicate: () => new FakeSubscriber() }, logger)
            fresh.registerReconnectHandler(handler)

            await fresh.initialize()

            expect(handler).not.toHaveBeenCalled()
        })

        it('Should call every handler each time the subscriber reconnects', function() {
            const first = jest.fn()
            const second = jest.fn()
            events.registerReconnectHandler(first)
            events.registerReconnectHandler(second)

            subscriber.reconnect()
            subscriber.reconnect()

            expect(first).toHaveBeenCalledTimes(2)
            expect(second).toHaveBeenCalledTimes(2)
            expect(logger.warn).toHaveBeenCalledTimes(2)
        })

        it('Should call the other handlers, and not throw, when one throws', function() {
            const failing = jest.fn(() => { throw new Error('Nope.') })
            const after = jest.fn()
            events.registerReconnectHandler(failing)
            events.registerReconnectHandler(after)

            expect(() => subscriber.reconnect()).not.toThrow()

            expect(after).toHaveBeenCalledTimes(1)
            expect(logger.error).toHaveBeenCalledWith(`A reconnect handler failed: `, expect.any(Error))
        })
    })

    describe('handleEvent()', function() {
        it('Should still pass events to their handlers after a reconnection', function() {
            const handler = jest.fn(() => true)
            events.registerHandler('Feature', [ 'enable' ], handler)

            subscriber.reconnect()
            subscriber.listener(JSON.stringify({ entity: 'Feature', action: 'enable' }), 'communities:events')

            expect(handler).toHaveBeenCalledWith(expect.objectContaining({ entity: 'Feature', action: 'enable' }))
        })
    })

    // Everything here comes straight from the client.
    describe('subscribe() and unsubscribe()', function() {
        const USER = 'a-user'
        const CONNECTION = 'a-connection'

        let handler = null
        let connection = null

        beforeEach(function() {
            handler = jest.fn(() => true)
            connection = { sessionId: 'a-session', send: jest.fn(), close: jest.fn() }
            events.registerHandler('Job', [ 'update' ], handler)
            events.registerHandler('Notification', [ 'create' ], handler)
            events.registerHandler('Feature', [ 'enable' ], handler)
            events.registerConnection(USER, CONNECTION, connection)
        })

        /**
         * Parse a client's message as the socket does, so that a `__proto__`
         * key is one of the message's own, and send it.
         *
         * @param {string} action 'subscribe' or 'unsubscribe'.
         * @param {string} message The message's JSON.
         *
         * @returns {void}
         */
        const send = function(action, message) {
            events[action](USER, CONNECTION, JSON.parse(message))
        }

        for(const [ action, confirmation ] of [ [ 'subscribe', 'confirmSubscription' ], [ 'unsubscribe', 'confirmUnsubscription' ] ]) {
            describe(`${action}()`, function() {

                it('Should pass on and confirm the messages the client sends', function() {
                    const contexts = {
                        Notification: { action: 'create' },
                        Job: { action: 'update', queue: 'resize-image', jobId: 7 }
                    }
                    for(const [ entity, context ] of Object.entries(contexts)) {
                        handler.mockClear()
                        connection.send.mockClear()

                        send(action, JSON.stringify({ entity: entity, audience: USER, action: action, context: context }))

                        const expected = { ...context, userId: USER, connectionId: CONNECTION }
                        expect(handler.mock.calls).toEqual([ [ { entity: entity, action: action, context: expected } ] ])
                        expect(connection.send.mock.calls).toEqual([ [ { entity: entity, action: confirmation, context: expected } ] ])
                    }
                    expect(logger.warn).not.toHaveBeenCalled()
                })

                const refused = {
                    'null': 'null',
                    'a string': '"Job"',
                    'an array': '[]',
                    'no entity': `{"action":"${action}","context":{"action":"create"}}`,
                    'an unknown entity': `{"entity":"Post","action":"${action}","context":{"action":"create"}}`,
                    "an entity that isn't for clients": `{"entity":"Feature","action":"${action}","context":{"action":"enable"}}`,
                    'an Authentication event': `{"entity":"Authentication","action":"${action}","context":{"action":"delete"}}`,
                    'an inherited entity': `{"entity":"constructor","action":"${action}","context":{"action":"create"}}`,
                    'a __proto__ entity': `{"entity":"__proto__","action":"${action}","context":{"action":"create"}}`,
                    'an entity in an array': `{"entity":["Notification"],"action":"${action}","context":{"action":"create"}}`,
                    'the wrong action': '{"entity":"Notification","action":"create","context":{"action":"create"}}',
                    'no context': `{"entity":"Notification","action":"${action}"}`,
                    'a null context': `{"entity":"Notification","action":"${action}","context":null}`,
                    'a string context': `{"entity":"Notification","action":"${action}","context":"create"}`,
                    'an array context': `{"entity":"Notification","action":"${action}","context":["create"]}`,
                    'an empty context': `{"entity":"Notification","action":"${action}","context":{}}`,
                    'an extra field': `{"entity":"Notification","action":"${action}","context":{"action":"create"},"options":{}}`,
                    'a __proto__ field': `{"entity":"Notification","action":"${action}","context":{"action":"create"},"__proto__":{"polluted":true}}`,
                    'an extra context field': `{"entity":"Notification","action":"${action}","context":{"action":"create","userId":"another-user"}}`,
                    'a __proto__ context field': `{"entity":"Notification","action":"${action}","context":{"action":"create","__proto__":{"polluted":true}}}`,
                    'a __proto__ context action': `{"entity":"Notification","action":"${action}","context":{"action":"__proto__"}}`,
                    'an invalid Job': `{"entity":"Job","action":"${action}","context":{"action":"constructor","queue":"prototype","jobId":"polluted"}}`
                }
                for(const [ name, message ] of Object.entries(refused)) {
                    it(`Should refuse ${name}`, function() {
                        const inherited = Reflect.ownKeys(Object.prototype)

                        send(action, message)

                        expect(handler).not.toHaveBeenCalled()
                        expect(connection.send).not.toHaveBeenCalled()
                        expect(logger.warn).toHaveBeenCalledTimes(1)
                        expect(Reflect.ownKeys(Object.prototype)).toEqual(inherited)
                    })
                }
            })
        }
    })
})
