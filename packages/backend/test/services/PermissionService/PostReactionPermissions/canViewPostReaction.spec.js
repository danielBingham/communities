const Logger = require('../../../../logger')
const FeatureFlags = require('../../../../features')

const ServiceError = require('../../../../errors/ServiceError')
const PermissionService = require('../../../../services/PermissionService')

const entities = require('../../../fixtures/entities')
const database = require('../../../fixtures/database')

describe("PostReactionPermissions.canViewPostReaction()", function() {

    const core = {
        logger: new Logger(),
        config: {
            s3: {
                bucket_url: '',
                access_id: '',
                access_key: '',
                bucket: ''
            },
        },
        database: {
            query: jest.fn()
        },
        queue: null,
        postmarkClient: {
            sendEmail: jest.fn()
        },
        features: new FeatureFlags() 
    }

    beforeEach(function() {
        core.database.query.mockReset()
        // Disable logging.
        core.logger.level = -1 
    })

    const currentUser = entities.users.dictionary['5c44ce06-1687-4709-b67e-de76c05acb6a']

    const postReaction = {
        id: '78a6c6ce-4b4c-4c6b-b934-56886fd340a9',
        userId: '3f69c43b-9ffc-4685-884a-99ac30629e93',
        postId: 'fabed713-6b9c-4a48-83bc-3c7fd230074d',
        reaction: 'like',
        createdDate: 'TIMESTAMP',
        updatedDate: 'TIMESTAMP'
    }

    it("Should allow anyone who isn't blocked to view a PostReaction", async function() {
        const service = new PermissionService(core)

        const canViewPostReaction = await service.can(currentUser, 'view', 'PostReaction', { postReaction: postReaction, userRelationship: null })

        expect(canViewPostReaction).toBe(true)
    })

    it("Should allow friends to view a PostReaction", async function() {
        const service = new PermissionService(core)

        const canViewPostReaction = await service.can(currentUser, 'view', 'PostReaction', { postReaction: postReaction, userRelationship: { status: 'confirmed' } })

        expect(canViewPostReaction).toBe(true)
    })

    it("Should not allow users on either side of a block to view a PostReaction", async function() {
        const service = new PermissionService(core)

        const canViewPostReaction = await service.can(currentUser, 'view', 'PostReaction', { postReaction: postReaction, userRelationship: { status: 'blocked' } })

        expect(canViewPostReaction).toBe(false)
    })

    it("Should load the relationship with the user who reacted when it isn't in the context", async function() {
        core.database.query.mockResolvedValue({ rows: [
            {
                UserRelationship_id: 'relationship-1',
                UserRelationship_userId: postReaction.userId,
                UserRelationship_relationId: currentUser.id,
                UserRelationship_status: 'blocked'
            }
        ] })

        const service = new PermissionService(core)

        const canViewPostReaction = await service.can(currentUser, 'view', 'PostReaction', { postReaction: postReaction })

        expect(canViewPostReaction).toBe(false)
        expect(core.database.query).toHaveBeenCalledTimes(1)
        expect(core.database.query.mock.calls[0][1]).toEqual([ currentUser.id, postReaction.userId ])
    })

    it("Should allow Site moderators to view a PostReaction, blocks or not", async function() {
        const service = new PermissionService(core)

        const siteModerator = { ...currentUser, siteRole: 'moderator' }
        const canViewPostReaction = await service.can(siteModerator, 'view', 'PostReaction', { postReaction: postReaction, userRelationship: { status: 'blocked' } })

        expect(canViewPostReaction).toBe(true)
    })

    it("Should throw an error without a PostReaction", async function() {
        const service = new PermissionService(core)

        await expect(service.can(currentUser, 'view', 'PostReaction', {})).rejects.toThrow(ServiceError)
    })
})
