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
})
