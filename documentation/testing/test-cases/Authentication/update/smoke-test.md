## [Update Authentication: Multifactor Authentication](documentation/testing/test-cases/Authentication/update/smoke-test.md)

Cases covering completing a log in with Multifactor Authentication.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.

#### Multifactor Authentication

- [ ] As a user with MFA enabled, I should be required to enter a TOPT token when logging in. (covered: e2e, integration)
    - As User1:
        - Log out.
        - Log in with username and password.
            - **Confirm presented with MFA screen.**
        - Enter current MFA token.
            - **Confirm log in success.**

- [ ] As a user with MFA enabled, I should be able to use one of my recovery codes in place of a TOPT token. (partially covered: e2e)
    - NOTE: The end-to-end test checks the log in. The email about the
      recovery code needs a person.
    - As User1:
        - Log out.
        - Log in with username and password.
            - **Confirm presented with an MFA screen.**
        - Switch to recovery code view.
        - Enter an invalid recovery code.
            - **Confirm error.**
        - Enter recovery code.
            - **Confirm log in success.**
            - **Confirm email notification of recovery code usage recieved.**

- [ ] As a user who has entered my password but not my MFA token, I cannot access authenticated content. (covered: e2e, integration)
    - As User1:
        - Log out, then log in with email and password so the MFA screen is shown.
        - Without entering a token, attempt to navigate directly to an authenticated page (e.g. the home feed or a group URL).
            - **Confirm authenticated content is not shown and I remain on the MFA screen.**
        - Attempt an authenticated action (e.g. loading my feed) via the app.
            - **Confirm the action is not permitted while MFA is pending.**
