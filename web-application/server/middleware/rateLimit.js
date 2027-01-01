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
 * The rate limits: how many requests may be made to each route in a minute.
 *
 * They're a safety net against floods, and nobody should reach one in normal
 * use. What limits someone guessing passwords, say, is how many they get
 * wrong: that's in the controllers and services that check them, with the same
 * Limiter.
 *
 * Someone who's logged in is counted by who they are, along with the address
 * they're at, so that people who share an address (a home, an office, everyone
 * at a meeting) don't share a limit. They also have a limit across all of their
 * addresses, so changing address only gets them so far.
 *
 * Anyone else can only be counted by address, which any number of people could
 * be sharing, so those limits are higher.
 *
 * The address is `request.ip`, which is only the caller's own because of the
 * 'trust proxy' setting (see app.js).
 ******************************************************************************/

const { Limiter } = require('@communities/backend')

const { isTest } = require('../testBrowser')

// The limits are in requests per minute.
const PERIOD = 60 * 1000

// How many times a route's limit someone who's logged in can reach, across all
// of their addresses.
const USER_MULTIPLE = 5

// The least that an address gets, for the people there who aren't logged in.
const MINIMUM_ADDRESS_LIMIT = 300

/**
 * Get what a request counts against: each of the limits it has to be under.
 *
 * @param {Request} request
 * @param {number} limit
 * @param {number} addressLimit
 *
 * @returns {Object[]} Each limit's `key`, its `limit`, and `who` it's for, for
 * the log. The narrowest comes first.
 */
const getLimits = function(request, limit, addressLimit) {
    const route = request.route.path.replaceAll('/', '-')
    const prefix = `web-application:rate-limit:${request.method}:${route}`

    // Requests for pages don't have a session.
    const userId = request.session?.user?.id
    if ( userId ) {
        return [
            { key: `${prefix}:user:${userId}:${request.ip}`, limit: limit, who: `User(${userId}) at IP(${request.ip})` },
            { key: `${prefix}:user:${userId}`, limit: limit * USER_MULTIPLE, who: `User(${userId})` }
        ]
    }

    return [ { key: `${prefix}:address:${request.ip}`, limit: addressLimit, who: `IP(${request.ip})` } ]
}

/**
 * Make the middleware that limits how many requests a route takes in a minute.
 * Those over the limit get a 429.
 *
 * @param {Core} core
 * @param {number} limit    How many requests each person who's logged in can
 * make, from one address.
 * @param {Object} [options]
 * @param {number} [options.addressLimit]   How many requests everyone at an
 * address who isn't logged in can make between them. By default it's `limit`,
 * or MINIMUM_ADDRESS_LIMIT if that's higher.
 *
 * @returns {Function} The Express middleware.
 */
const rateLimit = function(core, limit, { addressLimit = Math.max(limit, MINIMUM_ADDRESS_LIMIT) } = {}) {
    const limiter = new Limiter(core)

    return async function(request, response, next) {
        // The tests all run from one address, and make more requests than the
        // limits let any one person.
        if ( isTest(core, request) ) {
            next()
            return
        }

        // Stop at the first that's been reached, and give back what was taken
        // from the others, so that a refused request doesn't count against
        // any. Otherwise one device that won't stop trying could use up
        // everything its user has elsewhere.
        const limits = getLimits(request, limit, addressLimit)
        const taken = []
        for (const current of limits) {
            const entry = await limiter.take(current.key, current.limit, PERIOD)
            if ( entry !== null ) {
                taken.push({ key: current.key, entry: entry })
                continue
            }

            for (const { key, entry } of taken) {
                await limiter.giveBack(key, entry)
            }

            request.logger.warn(`${current.who} has reached the rate limit of ${current.limit} requests a minute to ${request.method} ${request.route.path}.`)
            response.status(429).json({
                error: {
                    type: 'too-many-requests',
                    message: `You are submitting too many requests. Please wait a minute and try again.`
                }
            })
            return
        }

        next()
    }
}

module.exports = rateLimit
