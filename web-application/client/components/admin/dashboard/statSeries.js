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
 * The data behind the admin dashboard's charts: the stats the server returns
 * turned into one point per day or month, the y axis's scale, and the labels.
 * Days and months are UTC throughout, as the server counts them.
 ******************************************************************************/

/**
 * A date's UTC day or month, as a sortable key.
 *
 * @param {Date} date The date.
 * @param {string} granularity 'day' or 'month'.
 *
 * @returns {string} `YYYY-MM-DD` for a day, `YYYY-MM` for a month.
 */
const periodKey = function(date, granularity) {
    return date.toISOString().substring(0, granularity === 'day' ? 10 : 7)
}

/**
 * The start of the period after the one `date` starts.
 *
 * @param {Date} date The start of a UTC day or month.
 * @param {string} granularity 'day' or 'month'.
 *
 * @returns {Date}
 */
const nextPeriod = function(date, granularity) {
    return granularity === 'day'
        ? new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1))
        : new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
}

/**
 * A period's full name, for the tooltip and the table.
 *
 * @param {string} key The period's key, from periodKey().
 * @param {string} granularity 'day' or 'month'.
 *
 * @returns {string} Such as "Dec 1, 2026" or "December 2026".
 */
export const formatPeriod = function(key, granularity) {
    if ( granularity === 'day' ) {
        return new Date(key).toLocaleString('default', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
    }
    return new Date(`${key}-01`).toLocaleString('default', { timeZone: 'UTC', month: 'long', year: 'numeric' })
}

/**
 * A period's short name, for the x axis.
 *
 * @param {string} key The period's key, from periodKey().
 * @param {string} granularity 'day' or 'month'.
 *
 * @returns {string} Such as "Dec 1" or "Dec '26".
 */
export const formatPeriodShort = function(key, granularity) {
    if ( granularity === 'day' ) {
        return new Date(key).toLocaleString('default', { timeZone: 'UTC', month: 'short', day: 'numeric' })
    }
    const month = new Date(`${key}-01`).toLocaleString('default', { timeZone: 'UTC', month: 'short' })
    return `${month} '${key.substring(2, 4)}`
}

/**
 * Turn the server's rows into one point per day or month, oldest first, for
 * a chart.  The server leaves out periods with nothing in them, so this
 * fills them in as 0, from the oldest period with data through the current
 * one, and keeps the last `count` of them.  The current period is marked
 * `inProgress`, since its count is still going up.
 *
 * @param {Object[]|null} rows The server's rows, in any order: `{ stat, day }`
 * with `day` as `YYYY-MM-DD`, or `{ stat, month }` with `month` as a
 * timestamp or a `YYYY-MM-DD` for its first day.  `stat` may be a string.
 * Rows without a day or month are skipped.
 * @param {Object} [options]
 * @param {string} [options.granularity='month'] 'day' or 'month'.
 * @param {number} [options.count] How many periods to keep: 30 days or 24
 * months by default.
 * @param {Date} [options.now] The current time; defaults to now.  For tests.
 *
 * @returns {Object[]} `{ key, value, inProgress, label, shortLabel }` for
 * each period, oldest first, or an empty array when there's no data.
 */
export const buildSeries = function(rows, options) {
    const granularity = options?.granularity ?? 'month'
    const count = options?.count ?? ( granularity === 'day' ? 30 : 24 )
    const now = options?.now ?? new Date()

    const values = new Map()
    for(const row of rows ?? []) {
        const when = granularity === 'day' ? row.day : row.month
        if ( when === null || when === undefined ) {
            continue
        }

        const date = new Date(when)
        if ( isNaN(date.getTime()) ) {
            continue
        }

        const key = periodKey(date, granularity)
        values.set(key, ( values.get(key) ?? 0 ) + Number(row.stat))
    }

    if ( values.size === 0 ) {
        return []
    }

    const keys = [ ...values.keys() ].sort()
    const currentKey = periodKey(now, granularity)
    const lastKey = keys[keys.length-1] > currentKey ? keys[keys.length-1] : currentKey

    const series = []
    let cursor = new Date(granularity === 'day' ? keys[0] : `${keys[0]}-01`)
    while ( periodKey(cursor, granularity) <= lastKey ) {
        const key = periodKey(cursor, granularity)
        series.push({
            key: key,
            value: values.get(key) ?? 0,
            inProgress: key === currentKey,
            label: formatPeriod(key, granularity),
            shortLabel: formatPeriodShort(key, granularity)
        })
        cursor = nextPeriod(cursor, granularity)
    }

    return series.slice(-count)
}

/**
 * The y axis's scale: a clean top value at or above `max`, and the ticks
 * from 0 to it, at most five of them, in whole numbers.
 *
 * @param {number} max The largest value plotted.
 *
 * @returns {Object} `{ max, ticks }`: the top of the axis, and the tick values
 * from 0 up.
 */
export const niceScale = function(max) {
    if ( ! ( max > 0 ) ) {
        return { max: 1, ticks: [ 0, 1 ] }
    }

    const rough = max / 4
    const magnitude = 10 ** Math.floor(Math.log10(rough))
    const step = Math.max(1, [ 1, 2, 5, 10 ].map((multiple) => multiple * magnitude).find((candidate) => candidate >= rough))
    const top = Math.ceil(max / step) * step

    const ticks = []
    for(let tick = 0; tick <= top; tick += step) {
        ticks.push(tick)
    }
    return { max: top, ticks: ticks }
}

/**
 * A value for the y axis: in full under 10,000, and compact (10K) on an axis
 * that reaches it, so every tick on an axis has the same style.
 *
 * @param {number} value The tick's value.
 * @param {number} axisMax The top of the axis, from niceScale().
 *
 * @returns {string} Such as "1,500" or "15K".
 */
export const formatAxisValue = function(value, axisMax) {
    if ( axisMax >= 10000 ) {
        return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
    }
    return value.toLocaleString('en-US')
}

/**
 * Which periods get a label on the x axis: every week for days, and every
 * six or three months for months, counted back from the newest so it's
 * always labeled.
 *
 * @param {number} count How many periods the chart has.
 * @param {string} granularity 'day' or 'month'.
 *
 * @returns {number[]} The indexes of the labeled periods.
 */
export const axisLabelIndexes = function(count, granularity) {
    let step = 1
    if ( granularity === 'day' ) {
        step = 7
    } else if ( count > 12 ) {
        step = 6
    } else if ( count > 6 ) {
        step = 3
    }

    const indexes = []
    for(let index = count - 1; index >= 0; index -= step) {
        indexes.unshift(index)
    }
    return indexes
}
