## [Delete Authentication: Log Out](documentation/testing/test-cases/Authentication/delete/full-regression.md)

Cases covering logging out.

### [Smoke Test](documentation/testing/test-cases/Authentication/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Log out

- [ ] As a user, logging out succeeds even when I was never logged in. (covered: integration)
    - As unauthenticated user:
        - Trigger a log out without having logged in.
            - **Confirm the request succeeds rather than erroring.**

### [Permissions](documentation/testing/test-cases/Authentication/delete/permissions.md)
