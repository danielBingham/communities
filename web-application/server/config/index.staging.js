/**************************************************************************************************
 *          Configuration: staging
 *
 * Loaded when NODE_ENV=staging (see index.js).
 *
 * Every string value declares where it comes from:
 *
 *   'aws-ssm-parameter:/path'  AWS Parameter Store, at /$COMMUNITIES_ENVIRONMENT_NAME/path
 *   'env:VARIABLE'             the environment variable VARIABLE
 *   anything else              used as written
 *
 * Nothing is read from the environment unless this file says `env:` for it.
 **************************************************************************************************/

module.exports = {
    host: 'aws-ssm-parameter:/host', 
    wsHost: 'aws-ssm-parameter:/ws-host',
    environment: 'staging',
    environmentName: 'env:COMMUNITIES_ENVIRONMENT_NAME',
    log_level: 'env:COMMUNITIES_LOG_LEVEL',
    // Database configuration
    database: {
        host: 'aws-ssm-parameter:/database/host',
        port: 'aws-ssm-parameter:/database/port',
        user: 'aws-ssm-parameter:/database/user',
        password: 'aws-ssm-parameter:/database/password',
        name: 'aws-ssm-parameter:/database/name',
        // TLS to the database: 'verify-full' checks the server's certificate
        // and host name against certificateAuthorities, the Amazon RDS root
        // certificate authority (PEM) the database uses; 'disable' connects
        // without TLS. See packages/backend/lib/database-tls.js.
        ssl: 'aws-ssm-parameter:/database/ssl',
        certificateAuthorities: 'aws-ssm-parameter:/database/certificate-authorities'
    },
    encryption: {
        mfa: {
            v1: {
                key: 'aws-ssm-parameter:/encryption/mfa/v1/key',
                algorithm: 'aws-ssm-parameter:/encryption/mfa/v1/algorithm',
                authTagLength: 'aws-ssm-parameter:/encryption/mfa/v1/auth-tag-length',
                initializationVectorLength: 'aws-ssm-parameter:/encryption/mfa/v1/initialization-vector-length',
                keyLength: 'aws-ssm-parameter:/encryption/mfa/v1/key-length',
                saltLength: 'aws-ssm-parameter:/encryption/mfa/v1/salt-length'
            }
        }
    },
    redis: {
        host: 'aws-ssm-parameter:/redis/host',
        port: 'aws-ssm-parameter:/redis/port',
        // TLS to Redis: 'verify-full' checks the server's certificate and
        // host name against Node's own certificate authorities; 'disable'
        // connects without TLS. AUTH: 'token' sends password, the
        // ElastiCache AUTH token, and needs 'verify-full'; 'none' sends no
        // password. See packages/backend/lib/redis-connection.js.
        tls: 'aws-ssm-parameter:/redis/tls',
        auth: 'aws-ssm-parameter:/redis/auth',
        password: 'aws-ssm-parameter:/redis/password'
    },
    session: {
        cookieName: 'aws-ssm-parameter:/session/cookie-name',
        headerName: 'aws-ssm-parameter:/session/header-name',
        platformHeader: 'aws-ssm-parameter:/session/platform-header',
        secret: 'aws-ssm-parameter:/session/secret' 
    },
    // The secret the integration tests send to create and delete their users
    // (see controllers/TestController.js). Staging and local development
    // only: production has no `test` block, and never loads those routes.
    test: {
        secret: 'aws-ssm-parameter:/test/secret'
    },
    // Storage: `driver` selects where uploaded files are kept, and the block
    // with the same name configures that driver (see
    // packages/backend/services/storage). With no access keys of its own,
    // the s3 driver reaches the bucket with the pod's EKS Pod Identity, as
    // Parameter Store is read.
    storage: {
        driver: 's3',
        s3: {
            bucket_url: 'aws-ssm-parameter:/storage/s3/bucket-url',
            bucket: 'aws-ssm-parameter:/storage/s3/bucket'
        }
    },
    // Email: `driver` selects how email is sent, and the block with the same
    // name configures that driver (see packages/backend/services/email).
    email: {
        driver: 'postmark',
        postmark: {
            api_token: 'aws-ssm-parameter:/postmark/api-token'
        }
    },
    // Push notifications: each block under `notifications` turns on the
    // driver with that name (see packages/backend/services/push).
    notifications: {
        ios: {
            privateCert: 'aws-ssm-parameter:/notifications/ios/apns-private-key-pem',
            publicCert: 'aws-ssm-parameter:/notifications/ios/apns-public-cert-pem', 
            applicationBundleID: 'aws-ssm-parameter:/notifications/ios/application-bundle-id',
            endpoint: 'aws-ssm-parameter:/notifications/ios/endpoint' 
        },
        android: {
            firebaseServiceAccount: 'aws-ssm-parameter:/notifications/android/firebase-service-account-json' 
        }
    },
    stripe: {
        // The secret key for the Stripe account the links below belong to.
        // The server uses it to find users' contributions, and to cancel
        // them or open the customer portal to change them (see
        // packages/backend/services/ContributionService.js).
        //
        // Outside production, use a sandbox key, and the sandbox's own copies
        // of the portal login and Payment Links: a key can only see objects
        // in its own sandbox or mode. The sandbox's links redirect back to
        // https://localhost:3000/account/contribute, so staging checkouts
        // return to local development.
        secretKey: 'aws-ssm-parameter:/stripe/secret-key',
        portal: "https://billing.stripe.com/p/login/28o8xf0LV92h0uc8ww",
        links: {
            5: "https://donate.stripe.com/fZecQm48n09F7racMU",
            10: "https://donate.stripe.com/eVa7w234j1dJaDm3cl",
            15: "https://donate.stripe.com/aEUaIe20f09Fh1KdQW",
            20: "https://donate.stripe.com/bIY4jQ7kz2hNfXG28f",
            40: "https://donate.stripe.com/3csaIegV9aOj3aUeUV",
            50: "https://donate.stripe.com/aEUdUqbAPcWraDm5kp",
            60: "https://donate.stripe.com/00gbMi5crg8D3aUfYY",
            100: "https://donate.stripe.com/5kA4jQ9sH9KfeTC3cg",
            200: "https://donate.stripe.com/fZe9Ea9sH4pVbHq003",
            500: "https://donate.stripe.com/8wM17E6gv8GbaDm4gi"
        }
    }
}
