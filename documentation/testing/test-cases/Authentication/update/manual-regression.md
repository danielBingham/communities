## [Update Authentication: Multifactor Authentication](documentation/testing/test-cases/Authentication/update/manual-regression.md)

Cases covering completing a log in with Multifactor Authentication.

### [Smoke Test](documentation/testing/test-cases/Authentication/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.
- [ ] A second browser or profile (Browser B) is available for the
      multi-session cases.

#### Multifactor Authentication

All of the MFA cases below require an MFA device (or a generated TOPT secret)
and so cannot be covered by the Integration suite.

- [ ] As a user with MFA enabled, I should be rate limited when I enter too many invalid TOPT tokens.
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

- [ ] As a user with MFA enabled, I should only be able to use each recovery code once.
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

- [ ] As a user with MFA enabled, I should be rate limited when I enter too many invalid recovery codes.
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

- [ ] As a user at the MFA screen, I can cancel and return to an unauthenticated state.
    - As User1:
        - Log out, then log in with email and password so the MFA screen is shown.
        - Click "Cancel".
            - **Confirm I am returned to an unauthenticated state and am not logged in.**
        - Attempt to navigate to an authenticated page.
            - **Confirm authenticated content is not shown.**

- [ ] As a user, a valid TOPT token succeeds after a few failed attempts and clears the counter.
    - As User1:
        - Log out and log in with email and password.
        - Enter an invalid TOPT token a few times (fewer than 10).
        - Enter a valid TOPT token.
            - **Confirm login succeeds.**
        - Log out and log in again, entering a valid token on the first try.
            - **Confirm login succeeds (the earlier failures did not carry over).**

- [ ] As a user, an out-of-date TOPT token is rejected.
    - As User1:
        - Log out and log in with email and password.
        - Note the current code in the authenticator app, then wait for it to roll over to a new code.
        - Enter the previous (now expired) code.
            - **Confirm it is rejected.**
        - Enter the current code.
            - **Confirm login succeeds.**

- [ ] As a user, the MFA token field rejects malformed input.
    - As User1:
        - Log out and log in with email and password to reach the MFA screen.
        - Submit with the token field empty.
            - **Confirm a validation error.**
        - Enter fewer than 6 digits and submit.
            - **Confirm a validation error.**
        - Enter more than 6 characters and submit.
            - **Confirm a validation error.**

- [ ] As a user, the recovery code field rejects malformed input.
    - As User1:
        - Log out and log in with email and password, then switch to the recovery code view.
        - Submit with the recovery code field empty.
            - **Confirm a validation error.**
        - Enter a recovery code of the wrong length and submit.
            - **Confirm a validation error.**

- [ ] As a user, switching between the TOPT and recovery code views keeps my pending login.
    - As User1:
        - Log out and log in with email and password to reach the MFA screen.
        - Switch to the recovery code view and back to the TOPT view.
        - Enter a valid TOPT token.
            - **Confirm login succeeds (I was not forced to re-enter my password).**

- [ ] As a user, invalid TOPT tokens and invalid recovery codes count toward the same rate limit.
    - As User1:
        - Log out and log in with email and password.
        - Enter a mix of invalid TOPT tokens and invalid recovery codes totaling 10 attempts.
            - **Confirm rate limiting engages.**
        - Wait 30 seconds and enter a valid token or recovery code.
            - **Confirm login succeeds.**
