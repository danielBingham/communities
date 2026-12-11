## [Delete User](documentation/testing/test-cases/User/delete/smoke-test.md)

Cases covering user deletion.

### Smoke Test

#### Pre-requisites

None.

#### Cases

- [ ] As a user, I can delete my account. (covered: e2e)
    - As an unauthenticated user:
        - Register a new user account.
        - Delete account.
            - **Confirm account successfully deletes.**
            - **Confirm the account can no longer be logged into.**
