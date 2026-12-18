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
 * The site's blocklist of email domains, which a site admin manages from the
 * admin pages. Nobody may register, or be invited, with an email address on
 * a blocklisted domain.
 ******************************************************************************/

const { fetchEndpoint } = require('./fetchEndpoint')

/**
 * As a site admin, add `domain` to the blocklist.
 *
 * @param {Object} adminSession A site admin's session, from loginAs().
 * @param {string} adminId      The site admin's id: the entry records who
 * added it.
 * @param {string} domain
 *
 * @returns {Promise<Object>} The Blocklist entry.
 */
const addBlocklistDomain = async function(adminSession, adminId, domain) {
    const response = await fetchEndpoint('POST', '/admin/blocklists', {
        session: adminSession,
        body: { userId: adminId, domain: domain, notes: 'Added by the test suite.' }
    })
    if ( ! response.ok ) {
        throw new Error(`Failed to add '${domain}' to the blocklist: ${response.status} ${JSON.stringify(response.content)}`)
    }
    return response.content.entity
}

/**
 * As a site admin, take an entry off the blocklist.
 *
 * @param {Object} adminSession A site admin's session.
 * @param {string} blocklistId  The entry's id, from addBlocklistDomain().
 *
 * @returns {Promise<void>}
 */
const deleteBlocklistDomain = async function(adminSession, blocklistId) {
    const response = await fetchEndpoint('DELETE', `/admin/blocklist/${encodeURIComponent(blocklistId)}`, { session: adminSession })
    if ( ! response.ok ) {
        throw new Error(`Failed to delete Blocklist(${blocklistId}): ${response.status} ${JSON.stringify(response.content)}`)
    }
}

module.exports = {
    addBlocklistDomain: addBlocklistDomain,
    deleteBlocklistDomain: deleteBlocklistDomain
}
