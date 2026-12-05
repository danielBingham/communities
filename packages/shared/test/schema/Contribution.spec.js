const { schema } = require('../../')

const ContributionSchema = schema.ContributionSchema

describe('ContributionSchema', function() {

    const types = (errors) => errors.map((error) => error.type).sort()

    describe('clean()', function() {
        it('Should keep only Contribution properties', function() {
            const cleaned = new ContributionSchema().clean({
                checkoutSessionId: 'cs_test_a1B2c3',
                amount: 500,
                status: 'active'
            })
            expect(cleaned).toEqual({ checkoutSessionId: 'cs_test_a1B2c3' })
        })

        it('Should trim the ids', function() {
            const cleaned = new ContributionSchema().clean({
                id: ' sub_1Abc ',
                userId: '\t5c44ce06-1687-4709-b67e-de76c05acb6a\n',
                checkoutSessionId: '  cs_test_a1B2c3 '
            })
            expect(cleaned).toEqual({
                id: 'sub_1Abc',
                userId: '5c44ce06-1687-4709-b67e-de76c05acb6a',
                checkoutSessionId: 'cs_test_a1B2c3'
            })
        })
    })

    describe('properties.id.validate()', function() {
        const validate = (value) => new ContributionSchema().properties.id.validate(value)

        it('Should accept a subscription id', function() {
            expect(validate('sub_1MowQVLkdIwHu7ixeRlqHVzs')).toEqual([])
        })

        it('Should reject ids that are not subscription ids', function() {
            expect(types(validate('cus_1MowQVLkdIwHu7ix'))).toEqual([ 'id:invalid' ])
            expect(types(validate('sub_'))).toEqual([ 'id:invalid' ])
            expect(types(validate('sub_abc/../cus_123'))).toEqual([ 'id:invalid' ])
        })

        it('Should reject ids that are too long', function() {
            expect(types(validate('sub_' + 'a'.repeat(252)))).toEqual([ 'id:too-long' ])
            expect(validate('sub_' + 'a'.repeat(251))).toEqual([])
        })

        it('Should reject null and non-strings', function() {
            expect(types(validate(null))).toEqual([ 'id:null' ])
            expect(types(validate(5))).toEqual([ 'id:invalid-type' ])
        })
    })

    describe('validate()', function() {
        it('Should accept a Checkout Session id to link', function() {
            const errors = new ContributionSchema().validate({ checkoutSessionId: 'cs_test_b1lUrYz5cAXDy0rHeWLJ8b2x' })
            expect(errors.all).toEqual([])
        })

        it('Should require a Checkout Session id', function() {
            const errors = new ContributionSchema().validate({})
            expect(types(errors.all)).toEqual([ 'checkoutSessionId:required' ])
        })

        it('Should reject ids that are not Checkout Session ids', function() {
            expect(types(new ContributionSchema().validate({ checkoutSessionId: 'sub_123' }).all))
                .toEqual([ 'checkoutSessionId:invalid' ])
            expect(types(new ContributionSchema().validate({ checkoutSessionId: 'cs_test_abc?x=1' }).all))
                .toEqual([ 'checkoutSessionId:invalid' ])
            expect(types(new ContributionSchema().validate({ checkoutSessionId: { id: 'cs_test_abc' } }).all))
                .toEqual([ 'checkoutSessionId:invalid-type' ])
        })
    })
})
