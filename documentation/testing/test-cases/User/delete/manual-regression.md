## [Delete User](documentation/testing/test-cases/User/delete/manual-regression.md)

Cases covering user deletion.

### [Smoke Test](documentation/testing/test-cases/User/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] An authenticator app is available to enrol for the MFA case.

#### Cases

- [ ] As a user with MFA, I can delete my account.
    - As an unauthenticated user:
        - Register a new user account.
        - Turn on Multifactor Authentication.
        - Delete account.
            - **Confirm account successfully deletes.**
            - **Confirm the account can no longer be logged into.**
