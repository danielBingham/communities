/******************************************************************************
 * The rate limits: what counts against them, and who they apply to. The tests'
 * own requests don't count, but only in development and on staging, and only
 * if they really are the tests'.
 ******************************************************************************/

const Logger = require('@communities/backend/logger')

const rateLimit = require('../../../server/middleware/rateLimit')
const { COOKIE_NAME, createTestBrowserToken } = require('../../../server/testBrowser')

const FakeRedis = require('./fixtures/FakeRedis')

const SECRET = 'a-shared-secret-for-the-end-to-end-tests'
const LIMIT = 2
const MINUTE = 60 * 1000

describe('rateLimit', function() {

    const originalEnvironment = process.env.NODE_ENV

    let core = null

    beforeEach(function() {
        core = {
            config: { test: { secret: SECRET } },
            redis: new FakeRedis()
        }

        jest.useFakeTimers()
    })

    afterEach(function() {
        jest.useRealTimers()
        process.env.NODE_ENV = originalEnvironment
    })

    /**
     * Make a request to a route that allows LIMIT a minute.
     *
     * @param {Object} [options]
     * @param {string} [options.ip]
     * @param {string} [options.method]
     * @param {string} [options.path]
     * @param {string} [options.platform] The session's platform.
     * @param {string} [options.cookie]   The Cookie header.
     *
     * @returns {Promise<boolean>} Whether it was let through.
     */
    const makeRequest = async function({ ip = '203.0.113.7', method = 'POST', path = '/authentication', platform = 'web', cookie } = {}) {
        const logger = new Logger()
        logger.level = -1

        const request = {
            route: { path: path },
            method: method,
            ip: ip,
            session: { platform: platform },
            logger: logger,
            get: (header) => header === 'Cookie' ? cookie : undefined
        }

        let status = null
        const response = {
            status: function(code) {
                status = code
                return this
            },
            json: function() {}
        }

        let allowed = false
        await rateLimit(core, LIMIT)(request, response, function() { allowed = true })

        expect(status).toBe(allowed ? null : 429)
        return allowed
    }

    /**
     * Make more requests than the limit allows, once any made before have
     * stopped counting.
     *
     * @param {string} environment What NODE_ENV is.
     * @param {Object} [options]   As for makeRequest().
     *
     * @returns {Promise<boolean>} Whether the last was refused.
     */
    const isLimited = async function(environment, options) {
        process.env.NODE_ENV = environment
        jest.advanceTimersByTime(MINUTE + 1)

        let allowed = true
        for (let count = 0; count < LIMIT + 2; count++) {
            allowed = await makeRequest(options)
        }
        return ! allowed
    }

    it('Should allow as many requests as the limit, and refuse the next', async function() {
        expect(await makeRequest()).toBe(true)
        expect(await makeRequest()).toBe(true)
        expect(await makeRequest()).toBe(false)
    })

    it('Should count requests made at the same time', async function() {
        const allowed = await Promise.all(Array.from({ length: 20 }, () => makeRequest()))
        expect(allowed.filter(Boolean)).toHaveLength(LIMIT)
    })

    it('Should count each address, method and route separately', async function() {
        expect(await isLimited('production')).toBe(true)

        expect(await makeRequest({ ip: '203.0.113.8' })).toBe(true)
        expect(await makeRequest({ method: 'DELETE' })).toBe(true)
        expect(await makeRequest({ path: '/tokens' })).toBe(true)
        expect(await makeRequest()).toBe(false)
    })

    it('Should stop counting each request a minute after it was made', async function() {
        expect(await makeRequest()).toBe(true)
        jest.advanceTimersByTime(MINUTE / 2)
        expect(await makeRequest()).toBe(true)

        // The first has stopped counting, and the second hasn't.
        jest.advanceTimersByTime(MINUTE / 2)
        expect(await makeRequest()).toBe(true)
        expect(await makeRequest()).toBe(false)
    })

    it('Should count refused requests', async function() {
        expect(await isLimited('production')).toBe(true)

        jest.advanceTimersByTime(MINUTE / 2)
        for (let count = 0; count < LIMIT; count++) {
            expect(await makeRequest()).toBe(false)
        }

        // Only the refused ones are from the last minute now.
        jest.advanceTimersByTime(MINUTE / 2)
        expect(await makeRequest()).toBe(false)
    })

    it(`Should only keep what it needs, for as long as it needs it`, async function() {
        for (let count = 0; count < 20; count++) {
            await makeRequest()
        }

        expect([ ...core.redis.sets.values() ].map((entries) => entries.length)).toEqual([ LIMIT + 1 ])
        expect([ ...core.redis.expirations.values() ]).toEqual([ MINUTE ])
    })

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
