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
const FeatureService = require('../services/FeatureService')
const FeatureFlags = require('../features')

/**
 * Keeps `core.features` in step with the `features` table, on each web
 * application and worker instance.
 *
 * Core.initialize() creates one, which loads the enabled flags. After that,
 * it reloads them:
 *
 * - When a feature is enabled or disabled. FeatureService publishes a
 *   Feature event, which reaches every instance.
 * - When the events subscriber reconnects to Redis. Redis doesn't keep
 *   pub/sub messages, so a Feature event published while the subscriber was
 *   disconnected never arrives.
 *
 * Loads run one at a time, so a load can't finish after a newer one and
 * leave older flags in place. A reload that fails is retried, with backoff,
 * until one succeeds.
 */
module.exports = class FeatureEvents {

    /**
     * Register for Feature events and reconnections. Call initialize() next
     * to load the flags: registering first means no change can fall between
     * the load and the events. A change saved before the load starts is in
     * the load, and one saved after it is announced by an event.
     *
     * @param {Core} core   The core whose `features` to keep current. Needs
     *  `database`, `logger` and `events`.
     * @param {Object} [options]
     * @param {number} [options.retryDelay=1000]   Milliseconds to wait before
     *  retrying a failed reload. It doubles after each failure in a row.
     * @param {number} [options.maxRetryDelay=30000]   The longest to wait
     *  between retries.
     */
    constructor(core, options = {}) {
        this.core = core
        this.featureService = new FeatureService(core)

        this.retryDelay = options.retryDelay ?? 1000
        this.maxRetryDelay = options.maxRetryDelay ?? 30000

        /**
         * The load that's running, if there is one.
         */
        this.loading = null

        /**
         * The load that will start when `loading` finishes, if there is one.
         */
        this.queued = null

        /**
         * The timer for the next retry of a failed reload, and how many
         * reloads in a row have failed.
         */
        this.retryTimer = null
        this.failures = 0

        /**
         * Set by shutdown(), after which nothing reloads.
         */
        this.stopped = false

        this.core.events.registerHandler('Feature', [ 'enable', 'disable' ], (event) => {
            return this.handle(event)
        })

        this.core.events.registerReconnectHandler(() => {
            this.refresh(`the events subscriber reconnected to Redis`)
        })
    }

    /**
     * Load the flags for the first time.
     *
     * @return {Promise} Resolves once `core.features` is set. Rejects if the
     *  flags couldn't be loaded, which should stop the app from starting.
     */
    async initialize() {
        await this.reload()
    }

    /**
     * Stop reloading: cancel any retry, and ignore further events. Called
     * by Core.shutdown().
     */
    shutdown() {
        this.stopped = true
        clearTimeout(this.retryTimer)
        this.retryTimer = null
    }

    /**
     * Handle a Feature event from the events system.
     *
     * @param {Object} event    The event. `event.context.name` is the
     *  feature that changed, when the instance that published it sent one.
     *
     * @return {boolean} Whether the event was one this handles.
     */
    handle(event) {
        if ( event.action === 'enable' || event.action === 'disable' ) {
            const name = event.context?.name ?? 'a feature'
            this.refresh(`${name} was ${event.action}d`)
            return true
        }

        return false
    }

    /**
     * Reload the flags, logging an error rather than throwing if that fails,
     * and retrying until a reload succeeds.
     *
     * @param {string} reason   Why the flags are being reloaded, for the log.
     *
     * @return {Promise} Resolves once the reload has succeeded or failed.
     */
    async refresh(reason) {
        if ( this.stopped ) {
            return
        }

        try {
            await this.reload()
        } catch (error) {
            this.core.logger.error(`Failed to reload the feature flags after ${reason}: `, error)
            this.scheduleRetry(reason)
        }
    }

    /**
     * Load the enabled flags into `core.features`.
     *
     * If a load is already running, it may have read the table before
     * whatever this call is for was saved. So this waits for it to finish,
     * and then loads again. Calls made while that second load is waiting
     * share it.
     *
     * @return {Promise} Resolves once a load that started after this call
     *  has finished. Rejects if that load failed.
     */
    reload() {
        if ( this.queued ) {
            return this.queued
        }

        if ( this.loading ) {
            this.queued = this.loading.catch(() => {}).then(() => this.startLoad())
            return this.queued
        }

        return this.startLoad()
    }

    /**
     * Start a load. Only reload() calls this, when no load is running.
     *
     * @return {Promise} The load.
     */
    startLoad() {
        this.queued = null
        this.loading = this.load().finally(() => {
            this.loading = null
        })
        return this.loading
    }

    /**
     * Read the enabled flags and replace `core.features` with them.
     */
    async load() {
        const features = await this.featureService.getEnabledFeatures()

        const previous = this.core.features
        this.core.features = new FeatureFlags(features)

        // It worked, so any retry still waiting has nothing left to do.
        clearTimeout(this.retryTimer)
        this.retryTimer = null
        this.failures = 0

        this.logChanges(previous, this.core.features)
    }

    /**
     * Retry a failed reload after a delay that doubles with each failure in
     * a row. Does nothing if a retry is already waiting.
     *
     * @param {string} reason   Why the failed reload was needed, for the log.
     */
    scheduleRetry(reason) {
        if ( this.stopped || this.retryTimer ) {
            return
        }

        const delay = Math.min(this.retryDelay * Math.pow(2, this.failures), this.maxRetryDelay)
        this.failures += 1

        this.core.logger.info(`Retrying the feature flag reload in ${delay} ms.`)
        this.retryTimer = setTimeout(() => {
            this.retryTimer = null
            this.refresh(reason)
        }, delay)

        // A retry mustn't keep the process running.
        this.retryTimer.unref()
    }

    /**
     * Log which flags a load turned on and off.
     *
     * @param {FeatureFlags|null} previous  The flags before the load, or
     *  null if this was the first.
     * @param {FeatureFlags} current    The flags the load set.
     */
    logChanges(previous, current) {
        const after = Object.keys(current.features)

        if ( previous === null || previous === undefined ) {
            this.core.logger.info(`Loaded the feature flags: ${after.length} enabled.`)
            return
        }

        const before = Object.keys(previous.features ?? {})
        const enabled = after.filter((name) => ! before.includes(name))
        const disabled = before.filter((name) => ! after.includes(name))

        const changes = [
            ...enabled.map((name) => `${name} enabled`),
            ...disabled.map((name) => `${name} disabled`)
        ]
        this.core.logger.info(`Reloaded the feature flags: `
            + `${changes.length > 0 ? changes.join(', ') : 'no change'}.`)
    }
}
