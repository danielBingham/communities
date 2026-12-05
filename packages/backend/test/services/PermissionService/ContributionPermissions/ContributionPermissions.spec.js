const Logger = require('../../../../logger')
const FeatureFlags = require('../../../../features')

const ServiceError = require('../../../../errors/ServiceError')
const PermissionService = require('../../../../services/PermissionService')

const entities = require('../../../fixtures/entities')

describe("ContributionPermissions", function() {

    const core = {
        logger: new Logger(),
        config: {},
        database: {
            query: jest.fn()
        },
        queue: null,
        features: new FeatureFlags()
    }

    const ME = '5c44ce06-1687-4709-b67e-de76c05acb6a'
    const OTHER = '2a7ae011-689c-4aa2-8f13-a53026d40964'
    const ADMIN = '4b660bba-3e58-493f-86e1-ec3c651acc40'
    const SUPERADMIN = '469931f6-26f2-4e1c-b4a0-849aed14e977'
    const INVITED = '032563a3-1a0d-42f2-ad85-aef588b81ebe'

    const ACTIONS = [ 'query', 'view', 'create', 'update', 'delete' ]

    beforeEach(function() {
        core.database.query.mockReset()
        // Disable logging.
        core.logger.level = -1
    })

    for (const action of ACTIONS) {
        describe(`can(user, '${action}', 'Contribution')`, function() {
            it("Should allow users to manage their own contributions", async function() {
                const service = new PermissionService(core)

                const can = await service.can(entities.users.dictionary[ME], action, 'Contribution', { userId: ME })

                expect(can).toBe(true)
                expect(core.database.query).not.toHaveBeenCalled()
            })

            it("Should not allow users to manage other users' contributions", async function() {
                const service = new PermissionService(core)

                const can = await service.can(entities.users.dictionary[ME], action, 'Contribution', { userId: OTHER })

                expect(can).toBe(false)
            })

            it("Should not allow admins to manage other users' contributions", async function() {
                const service = new PermissionService(core)

                expect(await service.can(entities.users.dictionary[ADMIN], action, 'Contribution', { userId: ME })).toBe(false)
                expect(await service.can(entities.users.dictionary[SUPERADMIN], action, 'Contribution', { userId: ME })).toBe(false)
            })

            it("Should not allow users who aren't confirmed to manage their contributions", async function() {
                const service = new PermissionService(core)

                const can = await service.can(entities.users.dictionary[INVITED], action, 'Contribution', { userId: INVITED })

                expect(can).toBe(false)
            })

            it("Should not allow unauthenticated users", async function() {
                const service = new PermissionService(core)

                const can = await service.can(null, action, 'Contribution', { userId: ME })

                expect(can).toBe(false)
            })

            it("Should throw a 'missing-context' ServiceError without a userId", async function() {
                const service = new PermissionService(core)

                try {
                    await service.can(entities.users.dictionary[ME], action, 'Contribution', {})
                } catch (error) {
                    expect(error).toBeInstanceOf(ServiceError)
                    expect(error.type).toBe('missing-context')
                }

                expect.hasAssertions()
            })
        })
    }
})
