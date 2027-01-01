## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/full-regression.md)

Cases covering logging in.

### [Smoke Test](documentation/testing/test-cases/Authentication/create/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.
- [ ] User3 has registered and hasn't confirmed their email.
- [ ] User4 has registered and confirmed their email, and hasn't accepted the
      Terms of Service.
- [ ] User5 has been invited by email and hasn't registered.

#### Log in

- [ ] As a user who hasn't confirmed my email, logging in takes me to email confirmation. (covered: e2e)
    - As User3:
        - Log in.
            - **Confirm the app shows the email confirmation page.**
        - Go to `/friends`.
            - **Confirm the app takes you back to the email confirmation page.**

- [ ] As a user who hasn't accepted the Terms of Service, logging in takes me to them, and I can't skip past them. (covered: e2e)
    - As User4:
        - Log in.
            - **Confirm the app asks you to read and accept the Terms of Service.**
            - **Confirm the Terms show in full, sections A to P, each but P with its short version.**
        - Go to `/friends`.
            - **Confirm the app takes you back to the Terms of Service.**
        - Click "Accept Terms of Service".
            - **Confirm you land in the app.**
        - Log out and log back in.
            - **Confirm you aren't asked to accept the Terms of Service again.**

- [ ] As someone who has been invited but hasn't registered, I can't log in. (covered: e2e)
    - As an unauthenticated visitor:
        - Log in with User5's email address and any password.
            - **Confirm the log in fails with "Login failed.", the same as a wrong password.**

- [ ] As a user, I get temporarily locked out after too many attempts. (partially covered: e2e, integration)
    - NOTE: The tests check that the account is locked out, even with the
      correct password. That the lock ends after 15 minutes needs a person.
    - As User1:
        - Attempt to login with the wrong pasword 10 times.
            - **Confirm locked out.**
        - Wait 15 minutes.
        - Login with correct password.
            - **Confirm logged in.**

- [ ] As a user, I can't log in for a minute after too many failed logins from my network. (covered: integration)
    - NOTE: Everyone on your network is refused for the minute, and the 15
      failures have to be within a minute of each other.
    - As unauthenticated user:
        - Attempt to log in 15 times, with emails that aren't associated to an account.
            - **Confirm each fails with "Login failed."**
        - Log in with User1's email and correct password.
            - **Confirm the message says there have been too many failed logins from your network, and to wait one minute.**
        - Wait a minute and log in again.
            - **Confirm logged in.**

- [ ] As a user who has logged in from another tab, logging in from this one takes me into the app. (covered: e2e)
    - As User1:
        - Open the login page in two tabs.
        - Log in from the first.
        - Log in from the second, without reloading it.
            - **Confirm the second tab opens the app, logged in.**

- [ ] As a user, I can only log in with the correct password. (covered: e2e, integration)
    - As unauthenticated user:
        - Attempt to log in with User1's email and incorrect password.
            - **Confirm login fails.**

- [ ] As a user, log in doesn't reveal whether an account with that email exists. (covered: e2e, integration)
    - As unauthenticated user:
        - Attempt to log in with an email not associated to an account.
        - Attempt to log in with User1's email and incorrect password.
            - **Confirm both failures give same message.**

- [ ] As a user, my email is normalized before I am authenticated. (covered: integration)
    - NOTE: The end-to-end test checks the capitalisation. The login form
      refuses an email with whitespace around it as invalid, without sending
      it, so only the integration test checks that.
    - As unauthenticated user:
        - Log in using User1's email with different capitalisation and surrounding whitespace.
            - **Confirm login succeeds.**

- [ ] As a user, I must supply a password when I supply an email. (covered: e2e, integration)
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

- [ ] As a banned user, I cannot log in. (covered: e2e, integration)
    - As User2 (banned):
        - Attempt to log in with the correct email and password.
            - **Confirm login is refused.**

### [Permissions](documentation/testing/test-cases/Authentication/create/permissions.md)
