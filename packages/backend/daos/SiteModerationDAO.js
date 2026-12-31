/******************************************************************************
 *
 *  Communities -- Non-profit cooperative social media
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

const DAO  = require('./DAO')

const PAGE_SIZE = 20
const SCHEMA = {
    'SiteModeration': {
        table: 'site_moderation',
        fields: {
            'id': {
                insert: DAO.INSERT.PRIMARY,
                update: DAO.UPDATE.PRIMARY,
                select: DAO.SELECT.ALWAYS,
                key: 'id'
            },
            'user_id': {
                insert: DAO.INSERT.REQUIRE,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.REQUEST,
                key: 'userId'
            },
            'status': {
                insert: DAO.INSERT.REQUIRE,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'status'
            },
            'reason': {
                insert: DAO.INSERT.ALLOW,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'reason'
            },
            'post_id': {
                insert: DAO.INSERT.ALLOW,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'postId'
            },
            'post_comment_id': {
                insert: DAO.INSERT.ALLOW,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'postCommentId'
            },
            'group_id': {
                insert: DAO.INSERT.ALLOW,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'groupId',
                needsFeature: 'feat-408-flag-profiles-and-groups'
            },
            'user_profile_id': {
                insert: DAO.INSERT.ALLOW,
                update: DAO.UPDATE.ALLOW,
                select: DAO.SELECT.ALWAYS,
                key: 'userProfileId',
                needsFeature: 'feat-408-flag-profiles-and-groups'
            },
            'created_date': {
                insert: DAO.INSERT.OVERRIDE,
                insertOverride: 'now()',
                update: DAO.UPDATE.DENY,
                select: DAO.SELECT.ALWAYS,
                key: 'createdDate'
            },
            'updated_date': {
                insert: DAO.INSERT.OVERRIDE,
                insertOverride: 'now()',
                update: DAO.UPDATE.OVERRIDE,
                updateOverride: 'now()',
                select: DAO.SELECT.ALWAYS,
                key: 'updatedDate'
            },
        }
    }
}

module.exports = class SiteModerationDAO extends DAO {

    constructor(core) {
        super(core)

        this.core = core

        this.entityMaps = SCHEMA
    }

    getSiteModerationSelectionString(fields) {
        return this.getSelectionString('SiteModeration', fields)
    }

    hydrateSiteModeration(row) {
        return this.hydrate('SiteModeration', row)
    }

    hydrateSiteModerations(rows) {
        const dictionary = {}
        const list = []

        for(const row of rows) {

            // Hydrate the siteModeration.
            if ( ! (row.SiteModeration_id in dictionary ) ) {
                dictionary[row.SiteModeration_id] = this.hydrateSiteModeration(row)
                list.push(row.SiteModeration_id)
            }
        }

        return { dictionary: dictionary, list: list }
    }

    async getSiteModerationById(id) {
        const results = await this.selectSiteModerations({
            where: `site_moderation.id = $1`,
            params: [ id ]
        })

        if ( results.list.length <= 0 || ! ( id in results.dictionary)) {
            return null
        }

        return results.dictionary[id]
    }

    async getSiteModerationByPostId(postId) {
        const results = await this.selectSiteModerations({
            where: `site_moderation.post_id = $1 AND site_moderation.post_comment_id IS NULL`,
            params: [ postId ]
        })

        if ( results.list.length <= 0 ) {
            return null
        }

        return results.dictionary[results.list[0]]
    }

    async getSiteModerationByPostCommentId(postCommentId) {
        const results = await this.selectSiteModerations({
            where: `site_moderation.post_comment_id = $1`,
            params: [ postCommentId ]
        })

        if ( results.list.length <= 0 ) {
            return null
        }

        return results.dictionary[results.list[0]]
    }

    async getSiteModerationByGroupId(groupId) {
        const results = await this.selectSiteModerations({
            where: `site_moderation.group_id = $1`,
            params: [ groupId ]
        })

        if ( results.list.length <= 0 ) {
            return null
        }

        return results.dictionary[results.list[0]]
    }

    async getSiteModerationByUserProfileId(userProfileId) {
        const results = await this.selectSiteModerations({
            where: `site_moderation.user_profile_id = $1`,
            params: [ userProfileId ]
        })

        if ( results.list.length <= 0 ) {
            return null
        }

        return results.dictionary[results.list[0]]
    }

    async selectSiteModerations(query) {
        let where = query.where ? `WHERE ${query.where}` : ''
        let params = query.params ? [ ...query.params ] : []
        let page  = query.page ? query.page : 1
        let order = query.order ? `${query.order}` : `site_moderation.created_date ASC`
        const fields = query.fields ? query.fields : []

        let paging = ''
        if ( 'page' in query && query.page !== undefined && query.page !== null) {
            const limit = query.perPage ? query.perPage : PAGE_SIZE
            const offset = limit * (page-1)

            paging = `
                LIMIT ${limit}
                OFFSET ${offset}
            `
        }

        const sql = `
            SELECT
                ${this.getSiteModerationSelectionString(fields)}
            FROM site_moderation
            ${where}
            ORDER BY ${order}
            ${paging}
        `

        const result = await this.core.database.query(sql, params)

        if ( result.rows.length <= 0 ) {
            return {
                dictionary: {},
                list: []
            }
        }

        return this.hydrateSiteModerations(result.rows)
    }

    async getSiteModerationPageMeta(query) {
        let where = query.where ? `WHERE ${query.where}` : ''
        let params = query.params ? [ ...query.params ] : []
        let page = query.page ? query.page : 1

        const results = await this.core.database.query(`
                SELECT
                    COUNT(*)
                FROM site_moderation
                ${where}
        `, params)

        const count = results.rows.length <= 0 ? 0 : results.rows[0].count
        const pageSize = query.perPage ? query.perPage : PAGE_SIZE
        return {
            count: count,
            page: page,
            pageSize: pageSize,
            numberOfPages: Math.floor(count / pageSize) + ( (count % pageSize) > 0 ? 1 : 0)
        }
    }

    async insertSiteModerations(siteModerations) {
        await this.insert('SiteModeration', siteModerations)
    }

    async updateSiteModeration(siteModeration) {
        await this.update('SiteModeration', siteModeration)
    }


    async deleteSiteModeration(siteModeration) {
        await this.core.database.query(`
            DELETE FROM site_moderation WHERE site_moderation.id = $1
        `, [ siteModeration.id])
    }

    /**
     * Delete a post's moderation if it's approved, so that an edited post
     * isn't covered by an approval of what it said before, and can be flagged
     * again. A moderation in any other state is left alone, and so are those
     * of the post's comments.
     *
     * The database sets `posts.site_moderation_id` to null as it goes. The
     * approval stays in `site_moderation_events`, by its post.
     *
     * @param {string} postId The post that's being edited.
     *
     * @returns {Promise<void>}
     */
    async deleteApprovedSiteModerationByPostId(postId) {
        await this.core.database.query(`
            DELETE FROM site_moderation
                WHERE site_moderation.post_id = $1
                    AND site_moderation.post_comment_id IS NULL
                    AND site_moderation.status = 'approved'
        `, [ postId ])
    }

    /**
     * Delete a comment's moderation if it's approved, as
     * deleteApprovedSiteModerationByPostId() does a post's.
     *
     * @param {string} postCommentId The comment that's being edited.
     *
     * @returns {Promise<void>}
     */
    async deleteApprovedSiteModerationByPostCommentId(postCommentId) {
        await this.core.database.query(`
            DELETE FROM site_moderation
                WHERE site_moderation.post_comment_id = $1
                    AND site_moderation.status = 'approved'
        `, [ postCommentId ])
    }

    /**
     * Delete a group's moderation if it's approved, as
     * deleteApprovedSiteModerationByPostId() does a post's. Those of the
     * group's posts are left alone.
     *
     * Needs the `feat-408-flag-profiles-and-groups` feature: without it, the
     * column may not exist.
     *
     * @param {string} groupId The group that's being edited.
     *
     * @returns {Promise<void>}
     */
    async deleteApprovedSiteModerationByGroupId(groupId) {
        await this.core.database.query(`
            DELETE FROM site_moderation
                WHERE site_moderation.group_id = $1
                    AND site_moderation.status = 'approved'
        `, [ groupId ])
    }

    /**
     * Delete the moderation of a user's profile if it's approved, as
     * deleteApprovedSiteModerationByPostId() does a post's. Those of what the
     * user has posted, or flagged, are left alone.
     *
     * Needs the `feat-408-flag-profiles-and-groups` feature: without it, the
     * column may not exist.
     *
     * @param {string} userProfileId The user whose profile is being edited.
     *
     * @returns {Promise<void>}
     */
    async deleteApprovedSiteModerationByUserProfileId(userProfileId) {
        await this.core.database.query(`
            DELETE FROM site_moderation
                WHERE site_moderation.user_profile_id = $1
                    AND site_moderation.status = 'approved'
        `, [ userProfileId ])
    }

}
