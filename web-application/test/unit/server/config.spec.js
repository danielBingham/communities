/******************************************************************************
 * Keeps the configuration definitions in step with each other.
 *
 * Every app has one committed definition per environment plus two development
 * examples. When a value is added to production, staging and both examples
 * need it too; these tests fail until they have it. The exceptions are the
 * email, storage and notifications blocks, where the environment example uses
 * the log, filesystem and log drivers; the web application's `test` block,
 * which production must never have; `database.certificateAuthorities`, which
 * only `database.ssl: 'verify-full'` uses; and `redis.password`, which only
 * `redis.auth: 'token'` uses. The environment example connects to the local
 * database without TLS and to the local Redis without AUTH, so it leaves
 * those two out. And the s3 driver's own access keys, `storage.s3.access_id`
 * and `access_key`, an override of the credentials Parameter Store is read
 * with: staging and production have them until feat-15 moves them to their
 * pods' roles, and the examples have none. And the Stripe Payment Links and
 * portal login, which belong to the Stripe account and mode of
 * `stripe.secretKey`: production's are live, and the examples' are the
 * sandbox's. Covers the web application and the worker.
 ******************************************************************************/

const path = require('path')

const apps = {
    'web-application': path.join(__dirname, '../../../server/config'),
    'worker': path.join(__dirname, '../../../../worker/config')
}

// The example files don't end in .js, but `require` loads a file with an
// unknown extension as JavaScript.
const load = (directory, name) => require(path.join(directory, name))

// { 'database.host': 'aws-ssm-parameter:/database/host', ... }
const flatten = function(definition, prefix = '') {
    const out = {}
    for (const [key, value] of Object.entries(definition)) {
        const keyPath = prefix ? `${prefix}.${key}` : key
        if ( typeof value === 'object' && value !== null && ! Array.isArray(value) ) {
            Object.assign(out, flatten(value, keyPath))
        } else {
            out[keyPath] = value
        }
    }
    return out
}

// The integration test fixtures' secret: staging and development only.
const testBlock = (key) => key.startsWith('test.')

// Values only one mode uses, which the environment example doesn't: the
// database's certificate authorities, for verify-full (no TLS to the local
// database), and Redis's AUTH token, for 'token' (no AUTH to the local Redis).
const unusedLocally = (key) => key === 'database.certificateAuthorities' || key === 'redis.password'
const withoutTestBlock = (definition) => Object.fromEntries(
    Object.entries(definition).filter(([key]) => ! testBlock(key)))

// The s3 driver's own access keys, which override Parameter Store's
// credentials (packages/backend/lib/aws-credentials.js): both or neither in
// each file. Only staging and production have them, until each moves to its
// pods' role.
const s3Keys = [ 'storage.s3.access_id', 'storage.s3.access_key' ]
const withoutS3Keys = (definition) => Object.fromEntries(
    Object.entries(definition).filter(([key]) => ! s3Keys.includes(key)))

// The Stripe Payment Links and portal login. They only work with a key from
// the same Stripe account and mode, so production has the live ones and the
// development examples have the sandbox's. Sandbox and test mode links have
// `test_` in their path.
const stripeAccount = (key) => key === 'stripe.portal' || key.startsWith('stripe.links.')
const withoutStripeAccount = (definition) => Object.fromEntries(
    Object.entries(definition).filter(([key]) => ! stripeAccount(key)))
const stripeAccountValues = (definition) => Object.fromEntries(
    Object.entries(definition).filter(([key]) => stripeAccount(key)))
const isSandbox = (url) => /\/test_/.test(url)

const variableFor = (parameter) => 'COMMUNITIES_' + parameter.replace(/^\/+/, '').replace(/[/-]/g, '_').toUpperCase()

describe.each(Object.entries(apps))('Configuration definitions: %s', function(app, directory) {

    const production = flatten(load(directory, 'index.production.js'))
    const staging = flatten(load(directory, 'index.staging.js'))
    const ssmExample = flatten(load(directory, 'index.development.js-ssm-example'))
    const envExample = flatten(load(directory, 'index.development.js-env-example'))

    it('Should name its own environment in each file', function() {
        expect(production.environment).toBe('production')
        expect(staging.environment).toBe('staging')
        expect(ssmExample.environment).toBe('development')
        expect(envExample.environment).toBe('development')
    })

    it('Should only contain strings, so nothing is read from process.env directly', function() {
        for (const definition of [ production, staging, ssmExample, envExample ]) {
            for (const [key, value] of Object.entries(definition)) {
                expect([ key, typeof value ]).toEqual([ key, 'string' ])
            }
        }
    })

    it('Should define the same values, from the same sources, in staging and the Parameter Store example', function() {
        const withoutEnvironment = ({ environment, ...rest }) => withoutStripeAccount(withoutS3Keys(rest))
        expect(withoutEnvironment(withoutTestBlock(staging))).toEqual(withoutEnvironment(production))
        expect(withoutEnvironment(withoutTestBlock(ssmExample))).toEqual(withoutEnvironment(production))
    })

    it("Should use production's live Stripe links, and the sandbox's everywhere else", function() {
        // The same amounts, and a portal login, everywhere.
        const keys = (definition) => Object.keys(stripeAccountValues(definition)).sort()
        for (const definition of [ staging, ssmExample, envExample ]) {
            expect(keys(definition)).toEqual(keys(production))
        }

        for (const [key, value] of Object.entries(stripeAccountValues(production))) {
            expect([ key, isSandbox(value) ]).toEqual([ key, false ])
        }

        for (const definition of [ ssmExample, envExample ]) {
            for (const [key, value] of Object.entries(stripeAccountValues(definition))) {
                expect([ key, isSandbox(value) ]).toEqual([ key, true ])
            }
        }
        expect(stripeAccountValues(envExample)).toEqual(stripeAccountValues(ssmExample))

        // Staging still has production's links (see feat-627). Whichever it
        // has, it has all of them, not a mix.
        expect([ stripeAccountValues(production), stripeAccountValues(ssmExample) ])
            .toContainEqual(stripeAccountValues(staging))
    })

    it('Should never give production a test block', function() {
        expect(Object.keys(production).filter(testBlock)).toEqual([])
    })

    it('Should select a known email driver and configure it in each file', function() {
        const drivers = { postmark: [ 'email.postmark.api_token' ], log: [] }
        for (const definition of [ production, staging, ssmExample, envExample ]) {
            expect(Object.keys(drivers)).toContain(definition['email.driver'])
            for (const key of drivers[definition['email.driver']]) {
                expect(definition).toHaveProperty([ key ])
            }
        }
        expect(production['email.driver']).toBe('postmark')
        expect(envExample['email.driver']).toBe('log')
    })

    it('Should select a known storage driver and configure it in each file', function() {
        const drivers = {
            s3: [ 'storage.s3.bucket_url', 'storage.s3.bucket' ],
            filesystem: [ 'storage.filesystem.directory', 'storage.filesystem.secret' ]
        }
        for (const definition of [ production, staging, ssmExample, envExample ]) {
            expect(Object.keys(drivers)).toContain(definition['storage.driver'])
            for (const key of drivers[definition['storage.driver']]) {
                expect(definition).toHaveProperty([ key ])
            }
            expect(s3Keys.map((key) => key in definition)).toEqual(s3Keys.map((key) => s3Keys[0] in definition))
        }
        expect(production['storage.driver']).toBe('s3')
        expect(envExample['storage.driver']).toBe('filesystem')

        // A local environment reaches S3 with the keys it reads Parameter
        // Store with, so the example has none of its own.
        for (const key of s3Keys) {
            expect(ssmExample).not.toHaveProperty([ key ])
        }
    })

    it('Should give staging and production no S3 keys: their pods reach S3 with EKS Pod Identity', function() {
        for (const key of s3Keys) {
            expect(staging).not.toHaveProperty([ key ])
            expect(production).not.toHaveProperty([ key ])
        }
    })

    it('Should only turn on known push drivers, each configured, under notifications', function() {
        const drivers = {
            ios: [ 'privateCert', 'publicCert', 'applicationBundleID', 'endpoint' ],
            android: [ 'firebaseServiceAccount' ],
            log: []
        }
        // Not flattened: the log driver's block is empty.
        const blocks = (name) => load(directory, name).notifications ?? {}
        for (const name of [ 'index.production.js', 'index.staging.js', 'index.development.js-ssm-example', 'index.development.js-env-example' ]) {
            for (const [driver, settings] of Object.entries(blocks(name))) {
                expect(Object.keys(drivers)).toContain(driver)
                for (const key of drivers[driver]) {
                    expect(settings).toHaveProperty([ key ])
                }
            }
        }
        expect(Object.keys(blocks('index.production.js'))).toEqual([ 'ios', 'android' ])
        expect(Object.keys(blocks('index.development.js-env-example'))).toEqual([ 'log' ])
    })

    it('Should read every other Parameter Store value from its matching variable in the environment example', function() {
        // The email, storage and notifications blocks legitimately differ:
        // the example uses the log, filesystem and log drivers.
        const driverBlock = (key) => key.startsWith('email.') || key.startsWith('storage.') || key.startsWith('notifications.')
        const outsideDriverBlocks = (definition) => Object.keys(definition)
            .filter((key) => ! driverBlock(key) && ! testBlock(key) && ! unusedLocally(key)).sort()
        expect(outsideDriverBlocks(envExample)).toEqual(outsideDriverBlocks(production))

        for (const [key, value] of Object.entries(production)) {
            if ( key === 'environment' || driverBlock(key) || unusedLocally(key) || stripeAccount(key) ) {
                continue
            }
            const expected = value.startsWith('aws-ssm-parameter:')
                ? `env:${variableFor(value.substring('aws-ssm-parameter:'.length))}`
                : value
            expect([ key, envExample[key] ]).toEqual([ key, expected ])
        }
    })
})

describe('Configuration definitions: the integration test secret', function() {
    const directory = apps['web-application']

    it('Should come from Parameter Store on staging and in the Parameter Store example', function() {
        expect(flatten(load(directory, 'index.staging.js'))['test.secret']).toBe('aws-ssm-parameter:/test/secret')
        expect(flatten(load(directory, 'index.development.js-ssm-example'))['test.secret']).toBe('aws-ssm-parameter:/test/secret')
    })

    it('Should come from its matching variable in the environment example', function() {
        expect(flatten(load(directory, 'index.development.js-env-example'))['test.secret'])
            .toBe(`env:${variableFor('/test/secret')}`)
    })
})
