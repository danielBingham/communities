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
const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')

const { initialize, logout, loginAs } = require('../../../lib/authentication')
const { createSuiteUsers, deleteSuiteUsers } = require('../../../lib/testUsers')
const { isFeatureEnabled } = require('../../../lib/system')
const { getUser, getUsers } = require('../../../lib/users')
const { openSocket, ping, closeSocket } = require('../../../lib/socket')
const {
    ACTIVITY_TRACKING_FEATURE,
    isSharedServer,
    getStats,
    getActivity,
    waitFor
} = require('../../../lib/stats')

// The users these tests log in as, or act on.
before(async function() {
    await createSuiteUsers({
        'user1': { name: 'Test User1' },
        'user9': { name: 'Test User9' },
        'user-site-moderator': { name: 'Test User Site Moderator', siteRole: 'moderator' },
        'user-site-admin': { name: 'Test User Site Admin', siteRole: 'admin' }
    })
})

after(async function() {
    await deleteSuiteUsers()
})

// user9 is the active user: made for this suite, so it hasn't been active today
// until these tests open its sockets.  Locally the counts are checked
// exactly.  On a shared server like staging, real users can become active
// between two reads, so the tests only check that the counts went up.
describe('GET /admin/stats', function() {

    let enabled = false
    let user = null
    let moderator = null
    let admin = null
    let activeUser = null

    // Every socket a test opens, closed in after().
    const sockets = []

    before(async function() {
        enabled = await isFeatureEnabled(ACTIVITY_TRACKING_FEATURE)

        user = await loginAs('user1')
        moderator = await loginAs('user-site-moderator')
        admin = await loginAs('user-site-admin')
        activeUser = await loginAs('user9')
    })

    after(async function() {
        for(const socket of sockets) {
            await closeSocket(socket)
        }

        await logout(user.session)
        await logout(moderator.session)
        await logout(admin.session)
        await logout(activeUser.session)
    })

    describe('Permissions', function() {

        it(`Should reject an unauthenticated request`, async function() {
            const session = await initialize()

            const response = await getStats(session)

            assert.equal(response.status, 401)
            assert.equal(response.content?.error?.type, 'not-authenticated')
        })

        it(`Should not let a user read the stats`, async function() {
            const response = await getStats(user.session)

            assert.equal(response.status, 403)
            assert.equal(response.content?.error?.type, 'not-authorized')
        })

        it(`Should not let a site moderator read the stats`, async function() {
            const response = await getStats(moderator.session)

            assert.equal(response.status, 403)
            assert.equal(response.content?.error?.type, 'not-authorized')
        })

        it(`Should let a site admin read the stats`, async function() {
            const response = await getStats(admin.session)

            assert.equal(response.status, 200)
            assert.ok(Array.isArray(response.content.usersPerMonth))
            assert.ok(Array.isArray(response.content.postsPerMonth))
            assert.ok(Array.isArray(response.content.moderationsPerMonth))
        })
    })

    describe('Active users', function() {

        it(`Should return the active user stats with tracking on, and nulls with it off`, async function() {
            const response = await getStats(admin.session)
            assert.equal(response.status, 200)

            const stats = response.content
            if ( ! enabled ) {
                assert.equal(stats.currentlyActive, null)
                assert.equal(stats.dau, null)
                assert.equal(stats.mau, null)
                return
            }

            assert.equal(typeof stats.currentlyActive, 'number')

            // The last 30 UTC days, newest first, every one of them present.
            assert.equal(stats.dau.length, 30)
            const today = new Date()
            for(const [ index, row ] of stats.dau.entries()) {
                const expected = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - index))
                assert.equal(row.day, expected.toISOString().substring(0, 10))
                assert.equal(typeof row.stat, 'number')
            }

            // Months with activity, newest first, each its first day.
            assert.ok(stats.mau.length <= 24)
            for(const [ index, row ] of stats.mau.entries()) {
                assert.match(row.month, /^\d{4}-\d{2}-01$/)
                assert.equal(typeof row.stat, 'number')
                if ( index > 0 ) {
                    assert.ok(row.month < stats.mau[index-1].month, 'Months should be newest first.')
                }
            }
        })

        it(`Should count a user once a day and once a month, however many sockets they open`, async function(t) {
            if ( ! enabled ) { t.skip(`${ACTIVITY_TRACKING_FEATURE} feature is not enabled`); return }

            const before = await getActivity(admin.session)

            sockets.push(await openSocket(activeUser.session))

            // The server records activity without waiting for it.
            const counted = await waitFor(async () => (await getActivity(admin.session)).today >= before.today + 1)
            assert.ok(counted, `Today's count should go up when the socket opens.`)

            const afterFirst = await getActivity(admin.session)
            assert.ok(afterFirst.thisMonth >= before.thisMonth + 1, `This month's count should go up too.`)
            assert.ok(afterFirst.currentlyActive >= 1, 'The user should be currently active.')

            // A second socket on the same session, and another from a second
            // login, as from a second tab and a second device.
            sockets.push(await openSocket(activeUser.session))
            const secondDevice = await loginAs('user9')
            sockets.push(await openSocket(secondDevice.session))
            await ping(sockets[0])

            // Give the server time to record them, if it was going to.
            await new Promise((resolve) => setTimeout(resolve, 1000))
            const afterMore = await getActivity(admin.session)

            if ( isSharedServer() ) {
                t.diagnostic(`On a shared server, so not checking the counts exactly.`)
                return
            }

            assert.equal(afterFirst.today, before.today + 1)
            assert.equal(afterFirst.thisMonth, before.thisMonth + 1)
            assert.equal(afterMore.today, afterFirst.today)
            assert.equal(afterMore.thisMonth, afterFirst.thisMonth)
        })

        // With tracking on or off: the server records activity after it
        // answers, never instead of answering.
        it(`Should keep answering pings`, async function() {
            const socket = await openSocket(activeUser.session)
            sockets.push(socket)

            await ping(socket)
            await ping(socket)
        })

        it(`Should set the user's activeDate, which only they and admins can see`, async function(t) {
            if ( ! enabled ) { t.skip(`${ACTIVITY_TRACKING_FEATURE} feature is not enabled`); return }

            sockets.push(await openSocket(activeUser.session))

            const adminResponse = await getUsers(admin.session, { admin: true, username: activeUser.user.username })
            assert.equal(adminResponse.status, 200)
            const adminView = adminResponse.content.dictionary[activeUser.user.id]
            assert.ok(adminView?.activeDate, 'An admin should see the activeDate.')
            assert.ok(Date.now() - new Date(adminView.activeDate).getTime() < 5 * 60 * 1000,
                'The activeDate should be within the last five minutes.')

            const selfResponse = await getUser(activeUser.session, activeUser.user.id)
            assert.equal(selfResponse.status, 200)
            assert.ok(selfResponse.content.entity.activeDate, 'The user should see their own activeDate.')

            const otherResponse = await getUser(user.session, activeUser.user.id)
            assert.equal(otherResponse.status, 200)
            assert.equal(otherResponse.content.entity.activeDate ?? null, null, 'Another user should not see the activeDate.')
        })
    })
})
