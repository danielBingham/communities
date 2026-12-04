const ServiceError = require('../../errors/ServiceError')
const StripeService = require('../../services/StripeService')

describe('StripeService', function() {

    const coreWithKey = function(secretKey) {
        return {
            config: {
                stripe: secretKey === undefined ? {} : { secretKey: secretKey }
            }
        }
    }

    describe('isConfigured()', function() {
        it('Should be configured with a key', function() {
            expect(new StripeService(coreWithKey('sk_test_123')).isConfigured()).toBe(true)
            expect(new StripeService(coreWithKey('rk_live_123')).isConfigured()).toBe(true)
        })

        it("Shouldn't be configured without a key, or with 'disabled'", function() {
            expect(new StripeService(coreWithKey(undefined)).isConfigured()).toBe(false)
            expect(new StripeService(coreWithKey('')).isConfigured()).toBe(false)
            expect(new StripeService(coreWithKey('disabled')).isConfigured()).toBe(false)
            expect(new StripeService({ config: {} }).isConfigured()).toBe(false)
        })
    })

    describe('getClient()', function() {
        it("Should throw 'stripe-not-configured' when Stripe is turned off", function() {
            const service = new StripeService(coreWithKey('disabled'))

            expect(() => service.getClient()).toThrow(ServiceError)
            try {
                service.getClient()
            } catch (error) {
                expect(error.type).toBe('stripe-not-configured')
            }
        })

        it('Should create the client once, pinned to our API version', function() {
            const service = new StripeService(coreWithKey('sk_test_123'))

            const client = service.getClient()

            expect(service.getClient()).toBe(client)
            expect(client.getApiField('version')).toBe(StripeService.API_VERSION)
        })
    })
})
