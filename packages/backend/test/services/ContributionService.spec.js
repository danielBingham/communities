const Logger = require('../../logger')

const ServiceError = require('../../errors/ServiceError')
const ContributionService = require('../../services/ContributionService')

describe('ContributionService', function() {

    const ME = '5c44ce06-1687-4709-b67e-de76c05acb6a'
    const OTHER = '2a7ae011-689c-4aa2-8f13-a53026d40964'

    const core = {
        logger: new Logger(),
        config: {
            host: 'https://communities.social',
            stripe: {
                secretKey: 'sk_test_unit'
            }
        },
        database: {
            query: jest.fn()
        }
    }

    const confirmedUser = { id: ME, status: 'confirmed', email: 'me@example.com' }

    /**
     * A Stripe subscription, as the API returns it.
     */
    const subscription = function(overrides) {
        return {
            id: 'sub_1',
            object: 'subscription',
            customer: 'cus_1',
            status: 'active',
            currency: 'usd',
            start_date: 1780000000,
            canceled_at: null,
            items: {
                data: [{
                    quantity: 1,
                    current_period_end: 1790000000,
                    price: {
                        currency: 'usd',
                        unit_amount: 1000,
                        recurring: { interval: 'month', interval_count: 1 }
                    }
                }]
            },
            ...overrides
        }
    }

    const link = function(overrides) {
        return {
            stripeCustomerId: 'cus_1',
            userId: ME,
            linkedBy: 'email',
            amount: 0,
            ...overrides
        }
    }

    const resourceMissing = function() {
        const error = new Error('No such object')
        error.type = 'StripeInvalidRequestError'
        error.code = 'resource_missing'
        return error
    }

    let service = null
    beforeEach(function() {
        // Disable logging.
        core.logger.level = -1

        service = new ContributionService(core)

        service.stripeService = {
            isConfigured: jest.fn(() => true),
            listCustomersByEmail: jest.fn(async () => []),
            retrieveCheckoutSession: jest.fn(),
            listSubscriptions: jest.fn(async () => []),
            retrieveSubscription: jest.fn(),
            cancelSubscription: jest.fn(),
            createPortalSession: jest.fn()
        }

        service.stripeCustomerDAO = {
            linkStripeCustomer: jest.fn(async (entity) => link({ ...entity })),
            getStripeCustomerById: jest.fn(async () => null),
            getStripeCustomersForUser: jest.fn(async () => ({ dictionary: {}, list: [] })),
            updateStripeCustomer: jest.fn(async () => undefined)
        }
    })

    const withLinks = function(...links) {
        const dictionary = {}
        for (const entity of links) {
            dictionary[entity.stripeCustomerId] = entity
        }
        service.stripeCustomerDAO.getStripeCustomersForUser.mockResolvedValue({
            dictionary: dictionary,
            list: links.map((entity) => entity.stripeCustomerId)
        })
    }

    describe('getMonthlyAmount()', function() {
        it('Should return the monthly amount in cents', function() {
            expect(ContributionService.getMonthlyAmount(subscription())).toBe(1000)
        })

        it('Should multiply by quantity and add up the items', function() {
            const sub = subscription()
            sub.items.data[0].quantity = 2
            sub.items.data.push({ quantity: 1, price: { unit_amount: 500, recurring: { interval: 'month', interval_count: 1 } } })

            expect(ContributionService.getMonthlyAmount(sub)).toBe(2500)
        })

        it('Should convert other intervals to their monthly equivalent', function() {
            const yearly = subscription()
            yearly.items.data[0].price.recurring = { interval: 'year', interval_count: 1 }
            yearly.items.data[0].price.unit_amount = 12000
            expect(ContributionService.getMonthlyAmount(yearly)).toBe(1000)

            const everyThreeMonths = subscription()
            everyThreeMonths.items.data[0].price.recurring = { interval: 'month', interval_count: 3 }
            everyThreeMonths.items.data[0].price.unit_amount = 3000
            expect(ContributionService.getMonthlyAmount(everyThreeMonths)).toBe(1000)
        })

        it('Should ignore items without a recurring price or an amount', function() {
            const sub = subscription()
            sub.items.data.push({ quantity: 1, price: { unit_amount: 500, recurring: null } })
            sub.items.data.push({ quantity: 1, price: { unit_amount: null, recurring: { interval: 'month' } } })

            expect(ContributionService.getMonthlyAmount(sub)).toBe(1000)
        })
    })

    describe('toContribution()', function() {
        it('Should keep only what the client needs, with the amount in dollars', function() {
            expect(ContributionService.toContribution(subscription(), ME)).toEqual({
                id: 'sub_1',
                userId: ME,
                status: 'active',
                amount: 10,
                currency: 'usd',
                nextPaymentDate: new Date(1790000000 * 1000).toISOString(),
                startedDate: new Date(1780000000 * 1000).toISOString(),
                canceledDate: null
            })
        })

        it('Should have no next payment once cancelled', function() {
            const contribution = ContributionService.toContribution(subscription({ status: 'canceled', canceled_at: 1785000000 }), ME)

            expect(contribution.nextPaymentDate).toBe(null)
            expect(contribution.canceledDate).toBe(new Date(1785000000 * 1000).toISOString())
        })
    })

    describe('linkByEmail()', function() {
        it("Should not look up users who haven't confirmed their email", async function() {
            const count = await service.linkByEmail({ id: ME, status: 'unconfirmed', email: 'me@example.com' })

            expect(count).toBe(0)
            expect(service.stripeService.listCustomersByEmail).not.toHaveBeenCalled()
        })

        it('Should look up the lowercased email, and link only exact matches', async function() {
            service.stripeService.listCustomersByEmail.mockResolvedValue([
                { id: 'cus_1', email: 'me@example.com' },
                { id: 'cus_2', email: ' ME@Example.com ' },
                { id: 'cus_3', email: 'me@example.com.evil' },
                { id: 'cus_4', email: 'me@example.com', deleted: true }
            ])

            const count = await service.linkByEmail({ id: ME, status: 'confirmed', email: ' Me@Example.com' })

            expect(service.stripeService.listCustomersByEmail).toHaveBeenCalledWith('me@example.com')
            expect(count).toBe(2)
            expect(service.stripeCustomerDAO.linkStripeCustomer.mock.calls.map((call) => call[0])).toEqual([
                { stripeCustomerId: 'cus_1', userId: ME, linkedBy: 'email' },
                { stripeCustomerId: 'cus_2', userId: ME, linkedBy: 'email' }
            ])
        })

        it('Should not count Customers already linked to another user', async function() {
            service.stripeService.listCustomersByEmail.mockResolvedValue([ { id: 'cus_1', email: 'me@example.com' } ])
            service.stripeCustomerDAO.linkStripeCustomer.mockResolvedValue(link({ userId: OTHER }))

            expect(await service.linkByEmail(confirmedUser)).toBe(0)
        })
    })

    describe('linkCheckoutSession()', function() {
        const session = function(overrides) {
            return {
                id: 'cs_test_1',
                client_reference_id: ME,
                mode: 'subscription',
                status: 'complete',
                customer: 'cus_9',
                ...overrides
            }
        }

        const expectServiceError = async function(promise, type) {
            await expect(promise).rejects.toBeInstanceOf(ServiceError)
            await expect(promise).rejects.toMatchObject({ type: type })
        }

        it("Should link the checkout's Customer to the user", async function() {
            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session())

            await service.linkCheckoutSession(confirmedUser, 'cs_test_1')

            expect(service.stripeCustomerDAO.linkStripeCustomer).toHaveBeenCalledWith({
                stripeCustomerId: 'cus_9', userId: ME, linkedBy: 'checkout-session'
            })
        })

        it('Should accept an expanded Customer', async function() {
            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ customer: { id: 'cus_9', object: 'customer' } }))

            await service.linkCheckoutSession(confirmedUser, 'cs_test_1')

            expect(service.stripeCustomerDAO.linkStripeCustomer.mock.calls[0][0].stripeCustomerId).toBe('cus_9')
        })

        it("Should report a session that doesn't exist as not found", async function() {
            service.stripeService.retrieveCheckoutSession.mockRejectedValue(resourceMissing())

            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'not-found')
        })

        it("Should report another user's session as not found", async function() {
            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ client_reference_id: OTHER }))
            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'not-found')

            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ client_reference_id: null }))
            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'not-found')

            expect(service.stripeCustomerDAO.linkStripeCustomer).not.toHaveBeenCalled()
        })

        it("Should reject sessions that aren't completed subscriptions", async function() {
            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ mode: 'payment' }))
            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'invalid-checkout-session')

            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ status: 'open' }))
            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'invalid-checkout-session')

            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session({ customer: null }))
            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'invalid-checkout-session')

            expect(service.stripeCustomerDAO.linkStripeCustomer).not.toHaveBeenCalled()
        })

        it('Should refuse to move a Customer linked to another user', async function() {
            service.stripeService.retrieveCheckoutSession.mockResolvedValue(session())
            service.stripeCustomerDAO.linkStripeCustomer.mockResolvedValue(link({ stripeCustomerId: 'cus_9', userId: OTHER }))

            await expectServiceError(service.linkCheckoutSession(confirmedUser, 'cs_test_1'), 'already-linked')
        })

        it("Should pass on Stripe's other errors", async function() {
            const error = new Error('Stripe is down')
            error.type = 'StripeConnectionError'
            service.stripeService.retrieveCheckoutSession.mockRejectedValue(error)

            await expect(service.linkCheckoutSession(confirmedUser, 'cs_test_1')).rejects.toBe(error)
        })
    })

    describe('refreshStripeCustomer()', function() {
        it('Should return the current subscriptions and store their monthly total', async function() {
            service.stripeService.listSubscriptions.mockResolvedValue([
                subscription({ id: 'sub_1' }),
                subscription({ id: 'sub_2', status: 'past_due' }),
                subscription({ id: 'sub_3', status: 'incomplete_expired' }),
                subscription({ id: 'sub_4', status: 'paused' })
            ])

            const current = await service.refreshStripeCustomer(link({ amount: 1000 }))

            expect(current.map((sub) => sub.id)).toEqual([ 'sub_1', 'sub_2' ])
            expect(service.stripeCustomerDAO.updateStripeCustomer).toHaveBeenCalledWith({ stripeCustomerId: 'cus_1', amount: 2000 })
        })

        it("Shouldn't write when the amount hasn't changed", async function() {
            service.stripeService.listSubscriptions.mockResolvedValue([ subscription() ])

            await service.refreshStripeCustomer(link({ amount: 1000 }))

            expect(service.stripeCustomerDAO.updateStripeCustomer).not.toHaveBeenCalled()
        })

        it('Should store zero when nothing is current', async function() {
            service.stripeService.listSubscriptions.mockResolvedValue([])

            await service.refreshStripeCustomer(link({ amount: 1000 }))

            expect(service.stripeCustomerDAO.updateStripeCustomer).toHaveBeenCalledWith({ stripeCustomerId: 'cus_1', amount: 0 })
        })
    })

    describe('getCurrentContributions()', function() {
        it("Should link by email, then return every linked Customer's current contributions, oldest first", async function() {
            withLinks(link({ stripeCustomerId: 'cus_1' }), link({ stripeCustomerId: 'cus_2' }))
            service.stripeService.listSubscriptions.mockImplementation(async (customerId) => {
                if ( customerId === 'cus_1' ) {
                    return [ subscription({ id: 'sub_new', start_date: 1785000000 }) ]
                }
                return [ subscription({ id: 'sub_old', customer: 'cus_2', start_date: 1780000000 }) ]
            })

            const contributions = await service.getCurrentContributions(confirmedUser)

            expect(service.stripeService.listCustomersByEmail).toHaveBeenCalledWith('me@example.com')
            expect(contributions.map((contribution) => contribution.id)).toEqual([ 'sub_old', 'sub_new' ])
            expect(contributions[0].userId).toBe(ME)
        })

        it("Should return nothing when the user has no linked Customers", async function() {
            expect(await service.getCurrentContributions(confirmedUser)).toEqual([])
            expect(service.stripeService.listSubscriptions).not.toHaveBeenCalled()
        })
    })

    describe('cancelContribution()', function() {
        it("Should cancel one of the user's current contributions and update the stored amount", async function() {
            service.stripeService.retrieveSubscription.mockResolvedValue(subscription())
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(link({ amount: 1000 }))
            service.stripeService.cancelSubscription.mockResolvedValue(subscription({ status: 'canceled', canceled_at: 1785000000 }))
            service.stripeService.listSubscriptions.mockResolvedValue([])

            const contribution = await service.cancelContribution(confirmedUser, 'sub_1')

            expect(service.stripeService.cancelSubscription).toHaveBeenCalledWith('sub_1')
            expect(service.stripeCustomerDAO.updateStripeCustomer).toHaveBeenCalledWith({ stripeCustomerId: 'cus_1', amount: 0 })
            expect(contribution.status).toBe('canceled')
            expect(contribution.userId).toBe(ME)
        })

        it("Should report other users' subscriptions as not found, without cancelling them", async function() {
            service.stripeService.retrieveSubscription.mockResolvedValue(subscription())

            // Not linked to anyone.
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(null)
            await expect(service.cancelContribution(confirmedUser, 'sub_1')).rejects.toMatchObject({ type: 'not-found' })

            // Linked to someone else.
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(link({ userId: OTHER }))
            await expect(service.cancelContribution(confirmedUser, 'sub_1')).rejects.toMatchObject({ type: 'not-found' })

            expect(service.stripeService.cancelSubscription).not.toHaveBeenCalled()
        })

        it("Should report subscriptions that don't exist, or aren't current, as not found", async function() {
            service.stripeService.retrieveSubscription.mockRejectedValue(resourceMissing())
            await expect(service.cancelContribution(confirmedUser, 'sub_1')).rejects.toMatchObject({ type: 'not-found' })

            service.stripeService.retrieveSubscription.mockResolvedValue(subscription({ status: 'canceled' }))
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(link())
            await expect(service.cancelContribution(confirmedUser, 'sub_1')).rejects.toMatchObject({ type: 'not-found' })

            expect(service.stripeService.cancelSubscription).not.toHaveBeenCalled()
        })
    })

    describe('createChangeAmountSession()', function() {
        it('Should start a portal session that updates the subscription and returns to the contribution page', async function() {
            service.stripeService.retrieveSubscription.mockResolvedValue(subscription())
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(link())
            service.stripeService.createPortalSession.mockResolvedValue({ url: 'https://billing.stripe.com/p/session/test_1' })

            const url = await service.createChangeAmountSession(confirmedUser, 'sub_1')

            expect(url).toBe('https://billing.stripe.com/p/session/test_1')
            expect(service.stripeService.createPortalSession).toHaveBeenCalledWith({
                customer: 'cus_1',
                return_url: 'https://communities.social/account/contribute',
                flow_data: {
                    type: 'subscription_update',
                    subscription_update: { subscription: 'sub_1' },
                    after_completion: {
                        type: 'redirect',
                        redirect: { return_url: 'https://communities.social/account/contribute' }
                    }
                }
            })
        })

        it("Should refuse other users' subscriptions", async function() {
            service.stripeService.retrieveSubscription.mockResolvedValue(subscription())
            service.stripeCustomerDAO.getStripeCustomerById.mockResolvedValue(link({ userId: OTHER }))

            await expect(service.createChangeAmountSession(confirmedUser, 'sub_1')).rejects.toMatchObject({ type: 'not-found' })
            expect(service.stripeService.createPortalSession).not.toHaveBeenCalled()
        })
    })

    describe('cancelAllForUser()', function() {
        it("Should cancel every subscription that hasn't ended, on every linked Customer", async function() {
            withLinks(link({ stripeCustomerId: 'cus_1', amount: 1000 }), link({ stripeCustomerId: 'cus_2', amount: 0 }))
            service.stripeService.listSubscriptions.mockImplementation(async (customerId) => {
                if ( customerId === 'cus_1' ) {
                    return [ subscription({ id: 'sub_1' }), subscription({ id: 'sub_2', status: 'incomplete_expired' }) ]
                }
                return [ subscription({ id: 'sub_3', customer: 'cus_2', status: 'past_due' }) ]
            })
            service.stripeService.cancelSubscription.mockImplementation(async (id) => subscription({ id: id, status: 'canceled' }))

            const cancelled = await service.cancelAllForUser(confirmedUser)

            expect(service.stripeService.listCustomersByEmail).toHaveBeenCalledWith('me@example.com')
            expect(service.stripeService.cancelSubscription.mock.calls.map((call) => call[0])).toEqual([ 'sub_1', 'sub_3' ])
            expect(cancelled.map((contribution) => contribution.id)).toEqual([ 'sub_1', 'sub_3' ])
            expect(service.stripeCustomerDAO.updateStripeCustomer).toHaveBeenCalledTimes(1)
            expect(service.stripeCustomerDAO.updateStripeCustomer).toHaveBeenCalledWith({ stripeCustomerId: 'cus_1', amount: 0 })
        })

        it('Should stop at the first error, so the account can be kept', async function() {
            withLinks(link({ stripeCustomerId: 'cus_1' }), link({ stripeCustomerId: 'cus_2' }))
            service.stripeService.listSubscriptions.mockResolvedValue([ subscription() ])
            const error = new Error('Stripe is down')
            error.type = 'StripeConnectionError'
            service.stripeService.cancelSubscription.mockRejectedValue(error)

            await expect(service.cancelAllForUser(confirmedUser)).rejects.toBe(error)
            expect(service.stripeService.cancelSubscription).toHaveBeenCalledTimes(1)
        })

        it("Should cancel linked Customers' subscriptions for users who aren't confirmed, without looking up their email", async function() {
            withLinks(link())
            service.stripeService.listSubscriptions.mockResolvedValue([ subscription() ])
            service.stripeService.cancelSubscription.mockResolvedValue(subscription({ status: 'canceled' }))

            await service.cancelAllForUser({ id: ME, status: 'unconfirmed', email: 'new@example.com' })

            expect(service.stripeService.listCustomersByEmail).not.toHaveBeenCalled()
            expect(service.stripeService.cancelSubscription).toHaveBeenCalledWith('sub_1')
        })

        it('Should do nothing when Stripe is turned off', async function() {
            service.stripeService.isConfigured.mockReturnValue(false)
            withLinks(link())

            expect(await service.cancelAllForUser(confirmedUser)).toEqual([])
            expect(service.stripeService.listCustomersByEmail).not.toHaveBeenCalled()
            expect(service.stripeService.listSubscriptions).not.toHaveBeenCalled()
        })
    })
})
