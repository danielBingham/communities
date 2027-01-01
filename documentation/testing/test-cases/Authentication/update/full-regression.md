## [Update Authentication: Multifactor Authentication](documentation/testing/test-cases/Authentication/update/full-regression.md)

Cases covering completing a log in with Multifactor Authentication.

### [Smoke Test](documentation/testing/test-cases/Authentication/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Multifactor Authentication

- [ ] As a user with MFA enabled, I should be rate limited when I enter too many invalid TOPT tokens. (covered: e2e)
    - As User1:
        - Log out.
        - Log in with email and password.
        - Enter an invalid TOPT token 10 times.
            - **Confirm rate limiting message shows with each additional attempt.**
        - Wait 30 seconds.
        - Enter an invalid TOPT token.
            - **Confirm non-rate limit error shows.**
        - Enter a valid TOPT token.
            - **Confirm login success.**

- [ ] As a user with MFA enabled, I should have to wait longer when I go on entering invalid codes.
    - As User1:
        - Log out.
        - Log in with email and password.
        - Enter an invalid TOPT token 10 times, then wait 30 seconds. Do it three times.
        - Enter an invalid TOPT token.
            - **Confirm the message says to wait 15 minutes.**
        - Wait 15 minutes, and enter a valid TOPT token.
            - **Confirm login success.**

- [ ] As a user with MFA enabled, I should be emailed when someone with my password enters 10 invalid codes in a day.
    - As User1:
        - Log out.
        - Log in with email and password.
        - Enter an invalid TOPT token 10 times.
            - **Confirm an email arrives, titled "Someone may have your password".**
        - Wait 30 seconds, and enter several more.
            - **Confirm no more emails arrive.**

- [ ] As a user with MFA enabled, I should only be able to use each recovery code once. (covered: e2e)
    - As User1:
        - Log out.
        - Log in with email and password.
            - **Confirm presented with MFA screen.**
        - Switch to recovery code screen.
        - Enter valid recovery code.
            - **Confirm successful login.**
        - Log out.
        - Log in with email and password.
            - **Confirm presented with MFA screen.**
        - Switch to recovery code screen.
        - Enter same recovery code as just used.
            - **Confirm error.**

- [ ] As a user with MFA enabled, I should be rate limited when I enter too many invalid recovery codes. (covered: e2e)
    - As User1:
        - Log out.
        - Log in with email and password.
        - Switch to recovery code screen.
        - Enter an invalid recovery code 10 times.
            - **Confirm rate limiting message shows with each additional attempt.**
        - Wait 30 seconds.
        - Enter an invalid recovery code.
            - **Confirm non-rate limit error shows.**
        - Enter a valid recovery code.
            - **Confirm success.**

- [ ] As a user at the MFA screen, I can cancel and return to an unauthenticated state. (covered: e2e)
    - As User1:
        - Log out, then log in with email and password so the MFA screen is shown.
        - Click "Cancel".
            - **Confirm I am returned to an unauthenticated state and am not logged in.**
        - Attempt to navigate to an authenticated page.
            - **Confirm authenticated content is not shown.**

- [ ] As a user, a valid TOPT token succeeds after a few failed attempts and clears the counter. (covered: e2e)
    - As User1:
        - Log out and log in with email and password.
        - Enter an invalid TOPT token a few times (fewer than 10).
        - Enter a valid TOPT token.
            - **Confirm login succeeds.**
        - Log out and log in again, entering a valid token on the first try.
            - **Confirm login succeeds (the earlier failures did not carry over).**

- [ ] As a user, an out-of-date TOPT token is rejected. (covered: e2e)
    - As User1:
        - Log out and log in with email and password.
        - Note the current code in the authenticator app, then wait for it to roll over to a new code.
        - Enter the previous (now expired) code.
            - **Confirm it is rejected.**
        - Enter the current code.
            - **Confirm login succeeds.**

- [ ] As a user, the MFA token field rejects malformed input. (covered: e2e)
    - As User1:
        - Log out and log in with email and password to reach the MFA screen.
        - Submit with the token field empty.
            - **Confirm a validation error.**
        - Enter fewer than 6 digits and submit.
            - **Confirm a validation error.**
        - Type more than 6 digits.
            - **Confirm the field only takes the first 6.**

- [ ] As a user, the recovery code field rejects malformed input. (covered: e2e)
    - As User1:
        - Log out and log in with email and password, then switch to the recovery code view.
        - Submit with the recovery code field empty.
            - **Confirm a validation error.**
        - Enter a recovery code of the wrong length and submit.
            - **Confirm a validation error.**

- [ ] As a user, switching between the TOPT and recovery code views keeps my pending login. (covered: e2e)
    - As User1:
        - Log out and log in with email and password to reach the MFA screen.
        - Switch to the recovery code view and back to the TOPT view.
        - Enter a valid TOPT token.
            - **Confirm login succeeds (I was not forced to re-enter my password).**

- [ ] As a user, invalid TOPT tokens and invalid recovery codes count toward the same rate limit. (covered: e2e)
    - As User1:
        - Log out and log in with email and password.
        - Enter a mix of invalid TOPT tokens and invalid recovery codes totaling 10 attempts.
            - **Confirm rate limiting engages.**
        - Wait 30 seconds and enter a valid token or recovery code.
            - **Confirm login succeeds.**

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
