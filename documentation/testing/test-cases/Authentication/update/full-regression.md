## [Update Authentication: Multifactor Authentication](documentation/testing/test-cases/Authentication/update/full-regression.md)

Cases covering completing a log in with Multifactor Authentication.

### [Manual Regression](documentation/testing/test-cases/Authentication/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Multifactor Authentication

- [ ] As a user, MFA verification is refused when I have not logged in. (covered: integration)
    - As unauthenticated user:
        - Submit an MFA verification without having entered an email and password first.
            - **Confirm the request is rejected.**

- [ ] As a user, MFA verification is refused when I omit the token. (covered: integration)
    - As User1 (with MFA enabled):
        - Log in with email and password to reach the MFA screen.
        - Submit the verification with no token supplied.
            - **Confirm the request is rejected.**

- [ ] As a user who is not mid-MFA-setup, verification is refused. (covered: integration)
    - As User1 (fully logged in, not setting up MFA):
        - Submit an MFA setup verification.
            - **Confirm the request is rejected.**

### [Permissions](documentation/testing/test-cases/Authentication/update/permissions.md)
