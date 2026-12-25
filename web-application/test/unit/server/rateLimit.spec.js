/******************************************************************************
 * The rate limits: who they apply to. The tests' own requests don't count,
 * but only in development and on staging, and only if they really are the
 * tests'.
 ******************************************************************************/

const Logger = require('@communities/backend/logger')

const rateLimit = require('../../../server/middleware/rateLimit')
const { COOKIE_NAME, createTestBrowserToken } = require('../../../server/testBrowser')

const SECRET = 'a-shared-secret-for-the-end-to-end-tests'
const LIMIT = 2

describe('rateLimit', function() {

    const originalEnvironment = process.env.NODE_ENV

    let core = null

    beforeEach(function() {
        // A stand in for Redis, for the counters.
        const values = new Map()
        core = {
            config: { test: { secret: SECRET } },
            redis: {
                get: async (key) => values.get(key) ?? null,
                set: async (key, value) => { values.set(key, value) }
            }
        }

        // The middleware tells one request from another by the millisecond
        // it was made in.
        jest.useFakeTimers()
    })

    afterEach(function() {
        jest.useRealTimers()
        process.env.NODE_ENV = originalEnvironment
    })

    /**
     * Make more requests than the limit allows, once any made before have
     * stopped counting.
     *
     * @param {string} environment        What NODE_ENV is.
     * @param {Object} [options]
     * @param {string} [options.platform] The session's platform.
     * @param {string} [options.cookie]   The Cookie header.
     *
     * @returns {Promise<boolean>} Whether any of them was refused.
     */
    const isLimited = async function(environment, { platform = 'web', cookie } = {}) {
        process.env.NODE_ENV = environment
        jest.advanceTimersByTime(61 * 1000)

        const logger = new Logger()
        logger.level = -1

        const middleware = rateLimit(core, LIMIT)
        let limited = false
        for (let count = 0; count < LIMIT + 2; count++) {
            const request = {
                route: { path: '/authentication' },
                method: 'POST',
                ip: '127.0.0.1',
                session: { platform: platform },
                logger: logger,
                get: (header) => header === 'Cookie' ? cookie : undefined
            }
            const response = {
                status: function(status) {
                    limited = status === 429
                    return this
                },
                json: function() {}
            }
            await middleware(request, response, function() {})
            jest.advanceTimersByTime(1)
        }
        return limited
    }

    // One cookie among others, as a browser sends them.
    const testBrowserCookie = `communities_id=an-id; ${COOKIE_NAME}=${createTestBrowserToken(SECRET)}`

    it('Should limit an ordinary browser in every environment', async function() {
        expect(await isLimited('development', { cookie: 'communities_id=an-id' })).toBe(true)
        expect(await isLimited('staging', { cookie: 'communities_id=an-id' })).toBe(true)
        expect(await isLimited('production', { cookie: 'communities_id=an-id' })).toBe(true)
    })

    it(`Should not limit the tests' API requests or browsers in development or on staging`, async function() {
        for (const environment of [ 'development', 'staging' ]) {
            expect(await isLimited(environment, { platform: 'test' })).toBe(false)
            expect(await isLimited(environment, { cookie: testBrowserCookie })).toBe(false)
        }
    })

    it('Should limit them in production', async function() {
        expect(await isLimited('production', { platform: 'test' })).toBe(true)
        expect(await isLimited('production', { cookie: testBrowserCookie })).toBe(true)
    })

    it(`Should limit a browser whose token wasn't made from the test secret`, async function() {
        const cookie = `${COOKIE_NAME}=${createTestBrowserToken('another-secret')}`
        expect(await isLimited('staging', { cookie: cookie })).toBe(true)
    })

    it(`Should limit a browser with a token when there's no test secret`, async function() {
        core.config = {}
        expect(await isLimited('staging', { cookie: testBrowserCookie })).toBe(true)
        expect(await isLimited('staging', { cookie: `${COOKIE_NAME}=undefined` })).toBe(true)
    })
})
