const PermissionService = require('../../../services/PermissionService')

describe('PermissionService.getHiddenUserIdsForUser()', function() {

    const core = {
        database: {
            query: jest.fn()
        }
    }

    beforeEach(function() {
        core.database.query.mockReset()
    })

    it('Should return the users on the other side of a block, whoever made it', async function() {
        core.database.query.mockResolvedValue({ rows: [
            { user_id: 'user-1', friend_id: 'blocked' },
            { user_id: 'blocker', friend_id: 'user-1' }
        ] })

        const service = new PermissionService(core)
        const hiddenUserIds = await service.getHiddenUserIdsForUser({ id: 'user-1', status: 'confirmed', siteRole: 'user' })

        expect(hiddenUserIds).toEqual([ 'blocked', 'blocker' ])
        expect(core.database.query.mock.calls[0][1]).toEqual([ 'user-1' ])
    })

    it('Should return no one when there are no blocks', async function() {
        core.database.query.mockResolvedValue({ rows: [] })

        const service = new PermissionService(core)

        expect(await service.getHiddenUserIdsForUser({ id: 'user-1', status: 'confirmed', siteRole: 'user' })).toEqual([])
    })

    it.each([ 'moderator', 'admin', 'superadmin' ])('Should hide no one from a site %s, blocks or not', async function(siteRole) {
        core.database.query.mockResolvedValue({ rows: [ { user_id: 'user-1', friend_id: 'blocked' } ] })

        const service = new PermissionService(core)

        expect(await service.getHiddenUserIdsForUser({ id: 'user-1', status: 'confirmed', siteRole: siteRole })).toEqual([])
    })
})
