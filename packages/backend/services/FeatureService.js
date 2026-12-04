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

const FeatureDAO = require('../daos/FeatureDAO')

const ExampleMigration = require('../migrations/ExampleMigration')
const UsernameMigration = require('../migrations/UsernameMigration')
const SubgroupMigration = require('../migrations/SubgroupMigration')
const Issue330GroupShortDescriptionAndRulesMigration = require('../migrations/Issue330GroupShortDescriptionAndRulesMigration')
const Issue252GroupSubscriptionMigration = require('../migrations/Issue252GroupSubscriptionMigration')
const Feat408FlagUsersAndGroupsMigration = require('../migrations/Feat408FlagUsersAndGroupsMigration')
const Fix486UniqueConstraintMigration = require('../migrations/Fix486UniqueConstraintMigration')
const Feat484FindActiveGroupsMigration = require('../migrations/Feat484FindActiveGroupsMigration')
const Feat491MutualFriendsMigration = require('../migrations/Feat491MutualFriendsMigration')
const Fix495SlowFriendsListMigration = require('../migrations/Fix495SlowFriendsListMigration')
const Feat377ImprovedFilePipelinesMigration = require('../migrations/Feat377ImprovedFilePipelinesMigration')
const Feat61MultifactorAuthenticationMigration = require('../migrations/Feat61MultifactorAuthenticationMigration')
const Fix563VideoPosterFailsOnMobileMigration = require('../migrations/Fix563VideoPosterFailsOnMobileMigration')
const Feat268CommentReactionsMigration = require('../migrations/Feat268CommentReactionsMigration')
const RecoveryCodesPrimaryKeyMigration = require('../migrations/RecoveryCodesPrimaryKeyMigration')
const Feat292MauTrackingMigration = require('../migrations/Feat292MauTrackingMigration')
const Feat627V1ContributionPageMigration = require('../migrations/Feat627V1ContributionPageMigration')

const ServiceError = require('../errors/ServiceError')
const MigrationError = require('../errors/MigrationError')


/**
 *  A Service for managing feature flags and migrations.  By necessity feature
 *  flags break the fourth wall, as it were, because they need to be referenced
 *  directly in code forks anyway, and they'll be changed directly in code and
 *  commits.  So we store them both in the database (to make it easy to link
 *  them to other entities) and in the code itself (so that they can be defined
 *  when they are created and needed and added to the database later).
 */
module.exports = class FeatureService {

    constructor(core) {
        this.core = core
        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.featureDAO = new FeatureDAO(core)

        /**
         * A list of flags by name.
         *
         * This list is manually configured, with the database being brought
         * into sync with it by an admin user after deployment.  Features will
         * be inserted into the database when the admin hits "insert" on the
         * dashboard.
         */
        this.features = {
            'example':  {
                migration: new ExampleMigration(core)
            },
            'issue-198-auto-generate-link-previews': {
                migration: new UsernameMigration(core)
            },
            'issue-165-subgroups': {
                migration: new SubgroupMigration(core)
            },
            'issue-330-group-short-description-and-rules': {
                migration: new Issue330GroupShortDescriptionAndRulesMigration(core)
            },
            'issue-252-group-subscriptions': {
                migration: new Issue252GroupSubscriptionMigration(core)
            },
            'feat-408-flag-profiles-and-groups': {
                migration: new Feat408FlagUsersAndGroupsMigration(core)
            },
            'fix-486-unique-constraint': {
                migration: new Fix486UniqueConstraintMigration(core)
            },
            'feat-484-find-active-groups': {
                migration: new Feat484FindActiveGroupsMigration(core)
            },
            'feat-491-mutual-friends': {
                migration: new Feat491MutualFriendsMigration(core)
            },
            'fix-495-slow-friends-list': {
                migration: new Fix495SlowFriendsListMigration(core)
            },
            'feat-377-improved-file-pipelines': {
                migration: new Feat377ImprovedFilePipelinesMigration(core)
            },
            'feat-61-multifactor-authentication': {
                migration: new Feat61MultifactorAuthenticationMigration(core)
            },
            'fix-563-video-poster-fails-on-mobile': {
                migration: new Fix563VideoPosterFailsOnMobileMigration(core)
            },
            'video-uploads': {},
            'feat-268-comment-reactions': {
                migration: new Feat268CommentReactionsMigration(core)
            },
            'recovery-codes-primary-key': {
                migration: new RecoveryCodesPrimaryKeyMigration(core)
            },
            'feat-292-mau-tracking': {
                migration: new Feat292MauTrackingMigration(core)
            },
            'feat-627-v1-contribution-page': {
                migration: new Feat627V1ContributionPageMigration(core)
            }

        }
    }

    /**
     * Get the enabled feature flags: the ones the code should treat as on,
     * and which can be shared with the frontend. FeatureEvents loads them
     * into `core.features`.
     *
     * NOTE: We're skipping the DAO here because we only need the name and the
     * status and none of the rest of the metadata, so we're going straight
     * to the database and just getting exactly what we need.
     *
     * @return {Promise<Object>} The enabled features, by name: `{ name, status }`.
     */
    async getEnabledFeatures() {
        const results = await this.database.query(`
            SELECT name, status FROM features WHERE status = $1
        `, [ 'enabled' ])

        const features = {}
        for (const row of results.rows) {
            features[row.name] = {
                name: row.name,
                status: row.status
            }
        }

        return features
    }

    /**
     * Get a single feature with its current status. Used in contexts where we
     * need the feature's full metadata.
     *
     * @param {string} name The name of the feature we want to get.
     */
    async getFeature(name) {
        const { dictionary } = await this.featureDAO.selectFeatures(`WHERE name = $1`, [ name ])

        let feature = dictionary[name]

        if ( ! feature && this.features[name] ) {
            feature = {
                name: name,
                status: 'uncreated'
            }
        }

        return feature
    }

    async updateFeatureStatus(name, status) {
        await this.featureDAO.updatePartialFeature({ name: name, status: status })
    }

    async insert(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'uncreated' ) {
            throw new ServiceError('wrong-state', 'Attempt to insert a feature that has already been created.')
        }

        await this.featureDAO.insertFeature({ name: name })
    }

    async initialize(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }
        const feature = await this.getFeature(name)
        if ( feature.status !== 'created' && feature.status !== 'uninitialized') {
            throw new ServiceError('wrong-state', 'Attempt to initialize a feature that is not ready for initialization.')
        }

        await this.updateFeatureStatus(name, 'initializing')

        try {
            if ( 'migration' in this.features[name] ) {
                await this.features[name].migration.initialize()
            }
        } catch (error) {
            // If we get a migration error and the status is 'rolled-back',
            // that means the migration was safely able to catch its own error
            // and rollback.  The database is in a known state.
            //
            // We want to throw the error to log the bug and we'll need to fix
            // the bug and redeploy, but we don't need to do database surgery.
            //
            // If the error isn't a MigrationError, or the status isn't
            // 'rolled-back', then the database is in an unknown state.  Leave
            // it the feature in 'initializing', we're going to need to do
            // surgery and we can update the status of the feature as part of
            // that effort.
            //
            // Hopefully the latter never happens.
            if ( error instanceof MigrationError && error.status == 'rolled-back' ) {
                await this.updateFeatureStatus(name, 'created')
            }
            throw error
        }

        await this.updateFeatureStatus(name, 'initialized')
    }

    async migrate(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'initialized' && feature.status !== 'rolled-back') {
            throw new ServiceError('wrong-state', 'Attempt to migrate a feature that is not ready for migration.')
        }

        await this.updateFeatureStatus(name, 'migrating')

        try {
            if ( 'migration' in this.features[name] ) {
                await this.features[name].migration.up()
            }
        } catch (error) {
            // See comment on initialize()
            if ( error instanceof MigrationError && error.status == 'rolled-back') {
                await this.updateFeatureStatus(name, 'initialized')
            }
            throw error
        }

        await this.updateFeatureStatus(name, 'migrated')
    }

    async enable(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'migrated' && feature.status !== 'disabled' ) {
            throw new ServiceError('wrong-state', 'Attempt to enable a feature that is not ready to be enabled.')
        }

        await this.updateFeatureStatus(name, 'enabled')
        await this.announceChange(name, 'enable')
    }

    async disable(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'enabled' ) {
            throw new ServiceError('wrong-state', 'Attempt to disable a feature that is not enabled.')
        }

        await this.updateFeatureStatus(name, 'disabled')
        await this.announceChange(name, 'disable')
    }

    /**
     * Tell every instance that a feature was enabled or disabled, so they
     * reload their feature flags. Its new status is already saved, so the
     * change has happened whatever happens here: this logs failures rather
     * than throwing them.
     *
     * - The other instances reload when the Feature event reaches them. If
     *   it can't be published, they keep the flags they have until they next
     *   reload: when another feature changes, when their events subscriber
     *   reconnects to Redis, or when they restart.
     * - This instance reloads before returning, so the request that made the
     *   change returns once this instance sees it.
     *
     * @param {string} name     The feature that changed.
     * @param {string} action   'enable' or 'disable'.
     */
    async announceChange(name, action) {
        try {
            await this.core.events.trigger(null, 'Feature', action, { name: name })
        } catch (error) {
            this.logger.error(`Failed to publish Feature(${name}):${action}. Other instances won't `
                + `see the change until they next reload their feature flags. Restart them to be sure.`, error)
        }

        await this.core.featureEvents.refresh(`${name} was ${action}d here`)
    }

    async rollback(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'disabled' && feature.status !== 'migrated' ) {
            throw new ServiceError('wrong-state', 'Attempt to roll back a feature that is not disabled or migrated.')
        }

        await this.updateFeatureStatus(name, 'rolling-back')

        try {
            if ( 'migration' in this.features[name] ) {
                await this.features[name].migration.down()
            }
        } catch (error) {
            // See comment on initialize()
            if ( error instanceof MigrationError && error.status == 'rolled-back') {
                await this.updateFeatureStatus(name, 'disabled')
            }
            throw error
        }

        await this.updateFeatureStatus(name, 'rolled-back')
    }

    async uninitialize(name) {
        if ( ! this.features[name] ) {
            return new ServiceError('missing-feature',
                `Attempt to initialize Feature(${name}) which doesn't exist.`)
        }

        const feature = await this.getFeature(name)
        if ( feature.status !== 'rolled-back' && feature.status !== 'initialized' ) {
            throw new ServiceError('wrong-state', 'Attempt to uninitialize a feature that is not rolled back or initialized.')
        }

        await this.updateFeatureStatus(name, 'uninitializing')

        try {
            if ( 'migration' in this.features[name] ) {
                await this.features[name].migration.uninitialize()
            }
        } catch (error) {
            // See comment on initialize()
            if ( error instanceof MigrationError && error.status == 'rolled-back') {
                await this.updateFeatureStatus(name, 'initialized')
            }
            throw error
        }

        await this.updateFeatureStatus(name, 'uninitialized')
    }


}
