/******************************************************************************
 * The Express app's settings.
 ******************************************************************************/

const Logger = require('@communities/backend/logger')

// Loading the real package loads every service with it, including some modules
// Jest can't load. Only the Logger is needed here.
jest.mock('@communities/backend', () => ({ Logger: require('@communities/backend/logger') }))

// The routes need a whole core, and these tests don't make requests to them.
jest.mock('../../../server/router', () => () => require('express').Router())
jest.mock('../../../server/pages', () => ({ createPageRouter: () => require('express').Router() }))

const { createExpressApp } = require('../../../server/app')

describe('createExpressApp()', function() {

    let app = null

    beforeAll(function() {
        const logger = new Logger()
        logger.level = -1

        const core = {
            logger: logger,
            config: {
                host: 'https://communities.social',
                wsHost: 'wss://communities.social',
                storage: { driver: 's3' }
            },
            storage: { contentOrigins: [] }
        }
        app = createExpressApp(core, function(request, response, next) { next() })
    })

    /**
     * Get what `request.ip` is for a request from the load balancer.
     *
     * @param {string} [forwardedFor] The X-Forwarded-For header it has.
     *
     * @returns {string}
     */
    const getIp = function(forwardedFor) {
        const request = Object.create(app.request)
        request.headers = forwardedFor === undefined ? {} : { 'x-forwarded-for': forwardedFor }
        request.socket = { remoteAddress: '10.0.1.20' }
        request.connection = request.socket
        return request.ip
    }

    it(`Should take a request's address from the load balancer`, function() {
        expect(getIp('203.0.113.7')).toBe('203.0.113.7')
    })

    it(`Should not take a request's address from whoever sent it`, function() {
        expect(getIp('192.0.2.1, 203.0.113.7')).toBe('203.0.113.7')
        expect(getIp('192.0.2.1, 10.0.1.21, 203.0.113.7')).toBe('203.0.113.7')
    })

    it(`Should use the connection's address without a proxy`, function() {
        expect(getIp()).toBe('10.0.1.20')
    })
})
