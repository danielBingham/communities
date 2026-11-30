## [Create System](documentation/testing/test-cases/System/create/full-regression.md)

Cases covering the logs the app sends the server when something goes wrong
in the browser or the mobile apps.

### [Smoke Test](documentation/testing/test-cases/System/create/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.

#### Cases

- [ ] As a user, the app's error logs are recorded.
    - As User1:
        - Send a client error log.
            - **Confirm it's accepted.**

- [ ] As an unauthenticated visitor, my error logs are dropped without an error.
    - As an unauthenticated visitor:
        - Send a client error log.
            - **Confirm the request succeeds, but nothing is recorded.**

- [ ] As a user, a malformed log is refused.
    - As User1:
        - Send a client error log missing its message.
            - **Confirm the request is refused as invalid.**

### [Permissions](documentation/testing/test-cases/System/create/permissions.md)
