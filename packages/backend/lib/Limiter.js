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

const crypto = require('node:crypto')

/**
 * Limits how often something can happen: requests to a route, failed logins
 * from an address, emails to a person.
 *
 * Each limit has a key, which says what's being counted and for whom, and is
 * a sorted set in Redis with an entry for each time it's happened, scored by
 * when. What counts is whatever is in it from the last `period`, so a limit
 * never starts again from nothing all at once.
 *
 * Take an entry before doing the thing, not after, if you can. Entries taken at the same
 * time, by any instance, count each other, so that nobody can get past a limit
 * by doing everything at once. If it turns out that it shouldn't count (the
 * password was right, say), give the entry back.
 */
module.exports = class Limiter {

    /**
     * @param {Core} core   Needs `redis`.
     */
    constructor(core) {
        this.core = core
    }

    /**
     * Take an entry from a limit, if there's one left. Being refused doesn't
     * count, so that someone who keeps trying gets in as soon as there's room.
     *
     * @param {string} key
     * @param {number} limit    How many entries there can be...
     * @param {number} period   ...in this many milliseconds.
     *
     * @returns {Promise<string|null>} The entry, for giveBack(), or null when
     * the limit has been reached.
     */
    async take(key, limit, period) {
        const now = Date.now()
        const entry = crypto.randomUUID()

        // A transaction, so that nothing else can come between adding our
        // entry and counting them.
        const results = await this.core.redis.multi()
            .zRemRangeByScore(key, 0, now - period)
            .zAdd(key, { score: now, value: entry })
            .zCard(key)
            .pExpire(key, period)
            .exec()

        if ( results[2] <= limit ) {
            return entry
        }

        await this.giveBack(key, entry)
        return null
    }

    /**
     * Ask whether a limit has been reached, without taking an entry. Anyone
     * else can take the last one before you do, so only use it when you won't be
     * taking one yourself.
     *
     * @param {string} key
     * @param {number} limit    As for take().
     * @param {number} period   As for take().
     *
     * @returns {Promise<boolean>}
     */
    async isReached(key, limit, period) {
        const now = Date.now()
        return await this.core.redis.zCount(key, now - period + 1, '+inf') >= limit
    }

    /**
     * Give back an entry that shouldn't count after all.
     *
     * @param {string} key
     * @param {string} entry    From take().
     *
     * @returns {Promise<void>}
     */
    async giveBack(key, entry) {
        await this.core.redis.zRem(key, entry)
    }

    /**
     * Give back every entry a limit has.
     *
     * @param {string} key
     *
     * @returns {Promise<void>}
     */
    async clear(key) {
        await this.core.redis.del(key)
    }
}
