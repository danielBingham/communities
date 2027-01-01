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
 * The rate limits: how many requests each IP address may make to each route in
 * a minute.
 *
 * The address is `request.ip`, which is only the caller's own because of the
 * 'trust proxy' setting (see app.js).
 *
 * Each address has a sorted set in Redis for each route and method, with an
 * entry for each of its requests, scored by when it was made. The count is the
 * entries from the last minute, so there's no moment when it starts again from
 * nothing. Requests that are refused count too.
 ******************************************************************************/

const crypto = require('node:crypto')

const { isTestBrowser } = require('../testBrowser')

// Calculate rate limits as requests per minute
const PERIOD = 60 * 1000

/**
 * Record a request against `key`, and count the ones made against it in the
 * last PERIOD, this one included.
 *
 * It's a single transaction, so that requests made at the same time, to any
 * instance, each count the others. Reading the count and writing it back
 * separately would let them all through on the same one.
 *
 * @param {Core} core
 * @param {string} key
 * @param {number} limit
 *
 * @returns {Promise<number>} The count, which stops at `limit + 1`: we don't
 * keep any more than it takes to know that a caller is over.
 */
const countRequest = async function(core, key, limit) {
    const now = Date.now()

    const results = await core.redis.multi()
        .zRemRangeByScore(key, 0, now - PERIOD)
        .zAdd(key, { score: now, value: crypto.randomUUID() })
        // Everything but the newest `limit + 1`.
        .zRemRangeByRank(key, 0, -(limit + 2))
        .zCard(key)
        .pExpire(key, PERIOD)
        .exec()

    return results[3]
}

/**
 * Make the middleware that limits a route to `limit` requests a minute from
 * each IP address. Those over it get a 429.
 *
 * @param {Core} core
 * @param {number} limit
 *
 * @returns {Function} The Express middleware.
 */
const rateLimit = function(core, limit) {
    return async function(request, response, next) {
        const route = request.route.path.replaceAll('/', '-')
        const method = request.method

        if ( limit === undefined || limit === null || typeof limit !== 'number' ) {
            next()
            return
        }

        if ( route === undefined || route === null || method === undefined || method === null) {
            next()
            return
        }


        // Skip the rate limiting when we're on dev or staging and the request is
        // from the integration or end-to-end tests: from their API helpers, or
        // one of their browsers.
        if ( ( process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'staging')
            && ( request.session?.platform === 'test' || isTestBrowser(core, request) )
        ) {
            next()
            return
        }

        const ipAddress = request.ip

        const requestCount = await countRequest(core, `web-application:rate-limit:${method}:${route}:${ipAddress}`, limit)

        request.logger.debug(`IP(${ipAddress}) has made ${requestCount} requests to ${method} ${route} against ${limit} in the last ${PERIOD / 1000} seconds.`)
        if ( requestCount > limit ) {
            request.logger.warn(`IP(${ipAddress}) is being rate limited.`)
            response.status(429).json({
                error: {
                    type: 'too-many-requests',
                    message: `You are submitting too many requests. Only ${limit} per ${PERIOD / 1000} seconds allowed.`
                }
            })
            return
        }

        next()
    }
}

module.exports = rateLimit
