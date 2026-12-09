const StripeCustomerDAO = require('../../daos/StripeCustomerDAO')

describe('StripeCustomerDAO', function() {

    const core = {
        database: {
            query: jest.fn()
        },
        features: {
            has: jest.fn(() => true)
        }
    }

    const ME = '5c44ce06-1687-4709-b67e-de76c05acb6a'

    const row = function(overrides) {
        return {
            StripeCustomer_stripeCustomerId: 'cus_1',
            StripeCustomer_userId: ME,
            StripeCustomer_linkedBy: 'email',
            StripeCustomer_amount: 1000,
            StripeCustomer_createdDate: 'TIMESTAMP',
            StripeCustomer_updatedDate: 'TIMESTAMP',
            ...overrides
        }
    }

    beforeEach(function() {
        core.database.query.mockReset()
    })

    describe('getStripeCustomersForUser()', function() {
        it("Should select and hydrate the user's Customers, oldest first", async function() {
            core.database.query.mockResolvedValue({ rowCount: 2, rows: [
                row(),
                row({ StripeCustomer_stripeCustomerId: 'cus_2', StripeCustomer_linkedBy: 'checkout-session', StripeCustomer_amount: 500 })
            ] })

            const dao = new StripeCustomerDAO(core)
            const results = await dao.getStripeCustomersForUser(ME)

            expect(results.list).toEqual([ 'cus_1', 'cus_2' ])
            expect(results.dictionary['cus_2']).toEqual({
                stripeCustomerId: 'cus_2',
                userId: ME,
                linkedBy: 'checkout-session',
                amount: 500,
                createdDate: 'TIMESTAMP',
                updatedDate: 'TIMESTAMP'
            })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(params).toEqual([ ME ])
            expect(sql).toMatch(/stripe_customers\.amount as "StripeCustomer_amount"/)
            expect(sql).toMatch(/WHERE stripe_customers\.user_id = \$1/)
            expect(sql).toMatch(/ORDER BY stripe_customers\.created_date ASC/)
        })
    })

    describe('getStripeCustomerById()', function() {
        it('Should return null when there is no such Customer', async function() {
            core.database.query.mockResolvedValue({ rowCount: 0, rows: [] })

            const dao = new StripeCustomerDAO(core)
            expect(await dao.getStripeCustomerById('cus_missing')).toBe(null)
        })
    })

    describe('linkStripeCustomer()', function() {
        it('Should insert without replacing an existing link, and return the link as it is now', async function() {
            core.database.query
                .mockResolvedValueOnce({ rowCount: 0, rows: [] })
                .mockResolvedValueOnce({ rowCount: 1, rows: [ row({ StripeCustomer_userId: 'someone-else' }) ] })

            const dao = new StripeCustomerDAO(core)
            const link = await dao.linkStripeCustomer({ stripeCustomerId: 'cus_1', userId: ME, linkedBy: 'email' })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(sql).toMatch(/INSERT INTO stripe_customers/)
            expect(sql).toMatch(/ON CONFLICT \(stripe_customer_id\) DO NOTHING/)
            expect(params).toEqual([ 'cus_1', ME, 'email', 0 ])

            expect(link.userId).toBe('someone-else')
        })
    })

    describe('updateStripeCustomer()', function() {
        it('Should only update the amount, and the updated date', async function() {
            core.database.query.mockResolvedValue({ rowCount: 1, rows: [] })

            const dao = new StripeCustomerDAO(core)
            await dao.updateStripeCustomer({ stripeCustomerId: 'cus_1', amount: 1500, userId: 'ignored', linkedBy: 'ignored' })

            const [ sql, params ] = core.database.query.mock.calls[0]
            expect(sql).toMatch(/UPDATE stripe_customers/)
            expect(sql).toMatch(/amount = \$2, updated_date = now\(\)/)
            expect(sql).toMatch(/WHERE stripe_customer_id = \$1/)
            expect(sql).not.toMatch(/user_id|linked_by/)
            expect(params).toEqual([ 'cus_1', 1500 ])
        })
    })
})
