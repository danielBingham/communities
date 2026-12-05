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

// The backend's index loads modules jest can't (linkpeek is ESM-only), so
// stand in for it with just what the controller uses.
jest.mock('@communities/backend', () => {
    class ServiceError extends Error {
        constructor(type, message) {
            super(message)
            this.type = type
        }
    }

    return {
        ServiceError: ServiceError,
        UserDAO: class {
            constructor() {
                this.getUserById = jest.fn(async (id) => ({ id: id, status: 'confirmed', email: 'me@example.com' }))
            }
        },
        PermissionService: class {
            static ACTIONS = { QUERY: 'query', VIEW: 'view', CREATE: 'create', UPDATE: 'update', DELETE: 'delete' }
            constructor() {
                this.can = jest.fn(async (user, action, entity, context) => context.userId === user.id)
            }
        },
        ContributionService: class {
            static FEATURE = 'feat-627-v1-contribution-page'
            constructor() {
                this.getCurrentContributions = jest.fn(async () => [])
                this.linkCheckoutSession = jest.fn(async () => undefined)
                this.cancelContribution = jest.fn()
                this.createChangeAmountSession = jest.fn()
            }
        }
    }
})

const { ServiceError } = require('@communities/backend')

const ControllerError = require('../../../server/errors/ControllerError')
const ContributionController = require('../../../server/controllers/ContributionController')

describe('ContributionController', function() {

    const ME = '5c44ce06-1687-4709-b67e-de76c05acb6a'
    const currentUser = { id: ME, status: 'confirmed' }

    const core = {
        features: {
            has: jest.fn(() => true)
        }
    }

    const stripeError = function(type, code) {
        const error = new Error(`A ${type}`)
        error.type = type
        error.code = code
        error.requestId = 'req_123'
        return error
    }

    const response = function() {
        const res = {}
        res.status = jest.fn(() => res)
        res.json = jest.fn(() => res)
        return res
    }

    const request = function(overrides) {
        return {
            session: { user: currentUser },
            params: { userId: ME },
            body: {},
            ...overrides
        }
    }

    beforeEach(function() {
        core.features.has.mockReturnValue(true)
    })

    describe('toControllerError()', function() {
        const toError = (error) => new ContributionController(core).toControllerError(error, currentUser, 'test')

        it("Should map the service's errors to statuses", function() {
            expect(toError(new ServiceError('not-found', 'Nope'))).toMatchObject({ status: 404, type: 'not-found' })
            expect(toError(new ServiceError('invalid-checkout-session', 'Nope'))).toMatchObject({ status: 400, type: 'invalid-checkout-session' })
            expect(toError(new ServiceError('already-linked', 'Nope'))).toMatchObject({ status: 409, type: 'already-linked' })
            expect(toError(new ServiceError('stripe-not-configured', 'Nope'))).toMatchObject({ status: 503, type: 'stripe-unavailable' })
        })

        it("Should report Stripe being unreachable, or refusing our key, as unavailable", function() {
            for (const type of [ 'StripeAuthenticationError', 'StripePermissionError', 'StripeAPIError', 'StripeConnectionError', 'StripeRateLimitError' ]) {
                const error = toError(stripeError(type))
                expect(error).toBeInstanceOf(ControllerError)
                expect(error).toMatchObject({ status: 503, type: 'stripe-unavailable' })
                expect(error.message).toMatch(/req_123/)
            }
        })

        it("Should report Stripe objects that don't exist as not found", function() {
            expect(toError(stripeError('StripeInvalidRequestError', 'resource_missing'))).toMatchObject({ status: 404, type: 'not-found' })
        })

        it("Should report requests Stripe rejects as our error", function() {
            expect(toError(stripeError('StripeInvalidRequestError', 'parameter_unknown'))).toMatchObject({ status: 500, type: 'stripe-error' })
        })

        it("Should pass on anything else untouched", function() {
            const error = new Error('Something else')
            expect(toError(error)).toBe(error)

            const serviceError = new ServiceError('missing-context', 'Something else')
            expect(toError(serviceError)).toBe(serviceError)
        })
    })

    describe('getContributions()', function() {
        it("Should answer 503 when the feature is off", async function() {
            core.features.has.mockReturnValue(false)
            const controller = new ContributionController(core)

            await expect(controller.getContributions(request(), response())).rejects.toMatchObject({ status: 503, type: 'unsupported' })
            expect(controller.contributionService.getCurrentContributions).not.toHaveBeenCalled()
        })

        it("Should look up the user from the database, and respond with a list", async function() {
            const controller = new ContributionController(core)
            controller.contributionService.getCurrentContributions.mockResolvedValue([
                { id: 'sub_1', userId: ME, amount: 10 },
                { id: 'sub_2', userId: ME, amount: 5 }
            ])

            const res = response()
            await controller.getContributions(request(), res)

            expect(controller.userDAO.getUserById).toHaveBeenCalledWith(ME, [ 'status', 'email' ])
            expect(controller.contributionService.getCurrentContributions).toHaveBeenCalledWith({ id: ME, status: 'confirmed', email: 'me@example.com' })
            expect(res.status).toHaveBeenCalledWith(200)
            expect(res.json).toHaveBeenCalledWith({
                dictionary: {
                    sub_1: { id: 'sub_1', userId: ME, amount: 10 },
                    sub_2: { id: 'sub_2', userId: ME, amount: 5 }
                },
                list: [ 'sub_1', 'sub_2' ],
                meta: { count: 2, page: 1, pageSize: 2, numberOfPages: 1 },
                relations: {}
            })
        })

        it("Should turn Stripe's errors into ControllerErrors", async function() {
            const controller = new ContributionController(core)
            controller.contributionService.getCurrentContributions.mockRejectedValue(stripeError('StripeConnectionError'))

            await expect(controller.getContributions(request(), response())).rejects.toMatchObject({ status: 503, type: 'stripe-unavailable' })
        })
    })

    describe('postContributionLinks()', function() {
        it("Should link the Checkout Session from the body, then respond with the user's contributions", async function() {
            const controller = new ContributionController(core)

            const res = response()
            await controller.postContributionLinks(request({ body: { checkoutSessionId: ' cs_test_abc ', userId: 'ignored' } }), res)

            expect(controller.contributionService.linkCheckoutSession).toHaveBeenCalledWith(expect.objectContaining({ id: ME }), 'cs_test_abc')
            expect(controller.contributionService.getCurrentContributions).toHaveBeenCalled()
            expect(res.status).toHaveBeenCalledWith(200)
        })

        it("Should reject a body without a Checkout Session id", async function() {
            const controller = new ContributionController(core)

            await expect(controller.postContributionLinks(request({ body: undefined }), response())).rejects.toMatchObject({ status: 400, type: 'invalid' })
            expect(controller.contributionService.linkCheckoutSession).not.toHaveBeenCalled()
        })
    })
})
