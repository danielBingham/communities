/******************************************************************************
 * The rate limits: who each request counts against, and whose don't count.
 * That's the tests' own, but only in development and on staging, and only if
 * they really are the tests'. Counting is Limiter's, which has tests of its
 * own in packages/backend.
 ******************************************************************************/

// Loading the real package loads every service with it, including some modules
// Jest can't load.
jest.mock('@communities/backend', () => ({ Limiter: require('@communities/backend/lib/Limiter') }))

const Logger = require('@communities/backend/logger')
const FakeRedis = require('@communities/backend/test/fixtures/FakeRedis')

const rateLimit = require('../../../server/middleware/rateLimit')
const { COOKIE_NAME, createTestBrowserToken } = require('../../../server/testBrowser')

const SECRET = 'a-shared-secret-for-the-end-to-end-tests'

// What the route allows, and what that comes to for a user across all of their
// addresses, and for an address.
const LIMIT = 2
const USER_LIMIT = 10
const ADDRESS_LIMIT = 300

const MINUTE = 60 * 1000

describe('rateLimit', function() {

    const originalEnvironment = process.env.NODE_ENV

    let core = null

    beforeEach(function() {
        core = {
            config: { test: { secret: SECRET } },
            redis: new FakeRedis()
        }

        process.env.NODE_ENV = 'production'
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
     * @param {string} [options.userId]   Who's logged in, if anyone is.
     * @param {string} [options.status]   Their status.
     * @param {string} [options.ip]
     * @param {string} [options.method]
     * @param {string} [options.path]
     * @param {string} [options.platform] The session's platform.
     * @param {string} [options.cookie]   The Cookie header.
     * @param {Object} [options.limits]   rateLimit()'s options.
     *
     * @returns {Promise<boolean>} Whether it was let through.
     */
    const makeRequest = async function({
        userId, status = 'confirmed', ip = '203.0.113.7', method = 'POST', path = '/posts', platform = 'web', cookie, limits
    } = {}) {
        const logger = new Logger()
        logger.level = -1

        const request = {
            route: { path: path },
            method: method,
            ip: ip,
            session: { platform: platform, user: userId ? { id: userId, status: status } : undefined },
            logger: logger,
            get: (header) => header === 'Cookie' ? cookie : undefined
        }

        let code = null
        const response = {
            status: function(value) {
                code = value
                return this
            },
            json: function() {}
        }

        let allowed = false
        await rateLimit(core, LIMIT, limits)(request, response, function() { allowed = true })

        expect(code).toBe(allowed ? null : 429)
        return allowed
    }

    /**
     * Make `count` requests, one after another.
     *
     * @param {number} count
     * @param {Object} [options] As for makeRequest().
     *
     * @returns {Promise<number>} How many were let through.
     */
    const makeRequests = async function(count, options) {
        let allowed = 0
        for (let request = 0; request < count; request++) {
            if ( await makeRequest(options) ) {
                allowed += 1
            }
        }
        return allowed
    }

    describe(`for someone who's logged in`, function() {
        it('Should allow as many requests as the limit, each minute', async function() {
            expect(await makeRequests(LIMIT + 3, { userId: 'a' })).toBe(LIMIT)
            jest.advanceTimersByTime(MINUTE)
            expect(await makeRequests(LIMIT + 3, { userId: 'a' })).toBe(LIMIT)
        })

        it('Should count people who share an address separately', async function() {
            for (let person = 0; person < 200; person++) {
                expect(await makeRequests(LIMIT, { userId: `person-${person}` })).toBe(LIMIT)
            }
        })

        it(`Should count people who haven't confirmed their email separately too`, async function() {
            for (let person = 0; person < 200; person++) {
                expect(await makeRequests(LIMIT, { userId: `person-${person}`, status: 'unconfirmed' })).toBe(LIMIT)
            }
        })

        it('Should allow them the limit at each of their addresses, up to a total', async function() {
            let allowed = 0
            for (let address = 1; address <= 20; address++) {
                allowed += await makeRequests(LIMIT + 1, { userId: 'a', ip: `203.0.113.${address}` })
            }
            expect(allowed).toBe(USER_LIMIT)
        })

        it('Should not count requests refused at one address against the total', async function() {
            expect(await makeRequests(50, { userId: 'a', ip: '203.0.113.1' })).toBe(LIMIT)
            expect(await makeRequests(LIMIT, { userId: 'a', ip: '203.0.113.2' })).toBe(LIMIT)
        })

        it('Should not count requests refused by the total against the address', async function() {
            for (let address = 1; address <= USER_LIMIT / LIMIT; address++) {
                await makeRequests(LIMIT, { userId: 'a', ip: `203.0.113.${address}` })
            }
            jest.advanceTimersByTime(MINUTE - 1)
            expect(await makeRequests(20, { userId: 'a', ip: '203.0.113.99' })).toBe(0)

            jest.advanceTimersByTime(1)
            expect(await makeRequests(LIMIT, { userId: 'a', ip: '203.0.113.99' })).toBe(LIMIT)
        })

        it('Should count each method and route separately', async function() {
            expect(await makeRequests(LIMIT + 1, { userId: 'a' })).toBe(LIMIT)
            expect(await makeRequest({ userId: 'a', method: 'GET' })).toBe(true)
            expect(await makeRequest({ userId: 'a', path: '/groups' })).toBe(true)
            expect(await makeRequest({ userId: 'a' })).toBe(false)
        })
    })

    describe(`for everyone who isn't logged in`, function() {
        it('Should give each address at least the minimum', async function() {
            expect(await makeRequests(ADDRESS_LIMIT + 5)).toBe(ADDRESS_LIMIT)
            expect(await makeRequest({ ip: '203.0.113.8' })).toBe(true)
        })

        it(`Should give it the route's own limit when that's higher`, async function() {
            expect(await makeRequests(405, { limits: { addressLimit: 400 } })).toBe(400)
        })

        it(`Should count requests without a session`, async function() {
            const response = { status: jest.fn(() => response), json: jest.fn() }
            const request = {
                route: { path: '/about/news/:slug' }, method: 'GET', ip: '203.0.113.7',
                logger: { warn: jest.fn() }, get: () => undefined
            }
            const middleware = rateLimit(core, LIMIT, { addressLimit: 1 })
            const next = jest.fn()
            await middleware(request, response, next)
            await middleware(request, response, next)
            expect(next).toHaveBeenCalledTimes(1)
            expect(response.status).toHaveBeenCalledWith(429)
        })

        it(`Should count them separately from people who are logged in there`, async function() {
            await makeRequests(ADDRESS_LIMIT + 1)
            expect(await makeRequest({ userId: 'a' })).toBe(true)
        })
    })

    describe(`for the tests' own requests`, function() {
        /**
         * Make more requests than the limit allows, once any made before have
         * stopped counting.
         *
         * @param {string} environment What NODE_ENV is.
         * @param {Object} [options]   As for makeRequest().
         *
         * @returns {Promise<boolean>} Whether any were refused.
         */
        const isLimited = async function(environment, options) {
            process.env.NODE_ENV = environment
            jest.advanceTimersByTime(MINUTE + 1)
            return await makeRequests(LIMIT + 2, { userId: 'a', ...options }) < LIMIT + 2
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
})
