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

/**
 * A stand in for Redis, with the commands Limiter uses. As in
 * Redis, a transaction's commands run together, some time after it's sent.
 */
class FakeRedis {
    constructor() {
        // Each key's entries, { value, score }, lowest score first.
        this.sets = new Map()
        // How long each key was last given to live.
        this.expirations = new Map()
    }

    async zRem(key, value) {
        const entries = this.sets.get(key) ?? []
        this.sets.set(key, entries.filter((entry) => entry.value !== value))
    }

    async zCount(key, min, max) {
        const isBelowMax = (score) => max === '+inf' || score <= max
        return ( this.sets.get(key) ?? [] ).filter((entry) => entry.score >= min && isBelowMax(entry.score)).length
    }

    async del(key) {
        this.sets.delete(key)
    }

    /**
     * Start a transaction.
     *
     * @returns {Object} Its commands, which can be chained, and `exec()`.
     */
    multi() {
        const entries = (key) => this.sets.get(key) ?? []
        const commands = {
            zRemRangeByScore: (key, min, max) => {
                this.sets.set(key, entries(key).filter((entry) => entry.score < min || entry.score > max))
            },
            zAdd: (key, entry) => {
                this.sets.set(key, [ ...entries(key), entry ].sort((a, b) => a.score - b.score))
            },
            zCard: (key) => entries(key).length,
            pExpire: (key, milliseconds) => { this.expirations.set(key, milliseconds) }
        }

        const queue = []
        const transaction = {
            exec: async function() {
                await Promise.resolve()
                return queue.map((run) => run())
            }
        }
        for (const [ name, command ] of Object.entries(commands)) {
            transaction[name] = function(...parameters) {
                queue.push(() => command(...parameters))
                return transaction
            }
        }
        return transaction
    }
}

module.exports = FakeRedis
