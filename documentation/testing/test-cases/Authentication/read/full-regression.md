## [Read Authentication: Session](documentation/testing/test-cases/Authentication/read/full-regression.md)

Cases covering reading the current session.

### [Manual Regression](documentation/testing/test-cases/Authentication/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Session

- [ ] As a user, my session reports who I am. (covered: integration)
    - As User1:
        - Log in and load the app.
            - **Confirm the session identifies User1 and exposes the full user record.**
            - **Confirm the session never contains a password or multifactor secret.**

- [ ] As an unauthenticated visitor, my session is empty. (covered: integration)
    - As unauthenticated user:
        - Load the app without logging in.
            - **Confirm the session is null.**
        - Load the app with no session credentials at all (a fresh private window).
            - **Confirm the session is null.**

- [ ] As a user, my session is emptied when I log out. (covered: integration)
    - As User1:
        - Log in, then log out.
            - **Confirm the session is null after logging out.**
            - **Confirm the previous session token is no longer accepted.**

- [ ] As a user mid-MFA-login, my session is reported as pending. (covered: integration)
    - As User1 (with MFA enabled):
        - Log in with email and password but do not enter a token.
            - **Confirm the session is reported as pending rather than authenticated.**

### [Permissions](documentation/testing/test-cases/Authentication/read/permissions.md)
