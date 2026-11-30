## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/full-regression.md)

Cases covering logging in.

### [Manual Regression](documentation/testing/test-cases/Authentication/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Log in

- [ ] As a user, I get temporarily locked out after too many attempts. (covered: integration)
    - As User1:
        - Attempt to login with the wrong pasword 10 times.
            - **Confirm locked out.**
        - Wait 15 minutes.
        - Login with correct password.
            - **Confirm logged in.**

- [ ] As a user, I can only log in with the correct password. (covered: integration)
    - As unauthenticated user:
        - Attempt to log in with User1's email and incorrect password.
            - **Confirm login fails.**

- [ ] As a user, log in doesn't reveal whether an account with that email exists. (covered: integration)
    - As unauthenticated user:
        - Attempt to log in with an email not associated to an account.
        - Attempt to log in with User1's email and incorrect password.
            - **Confirm both failures give same message.**

- [ ] As a user, my email is normalized before I am authenticated. (covered: integration)
    - As unauthenticated user:
        - Log in using User1's email with different capitalisation and surrounding whitespace.
            - **Confirm login succeeds.**

- [ ] As a user, I must supply a password when I supply an email. (covered: integration)
    - As unauthenticated user:
        - Submit the login form with User1's email and no password at all.
            - **Confirm login is rejected.**
        - Submit with User1's email and an empty password.
            - **Confirm login is rejected.**
        - Submit with User1's email and a password of only whitespace.
            - **Confirm login is rejected.**

- [ ] As a user, an authentication attempt with neither an email nor a token is rejected. (covered: integration)
    - As unauthenticated user:
        - Submit an authentication request carrying neither an email nor a token.
            - **Confirm the request is rejected.**

- [ ] As a banned user, I cannot log in. (covered: integration)
    - As User2 (banned):
        - Attempt to log in with the correct email and password.
            - **Confirm login is refused.**

### [Permissions](documentation/testing/test-cases/Authentication/create/permissions.md)
