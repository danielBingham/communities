## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/manual-regression.md)

Cases covering logging in.

### [Smoke Test](documentation/testing/test-cases/Authentication/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has registered and hasn't confirmed their email.
- [ ] User2 has registered and confirmed their email, and hasn't accepted the
      Terms of Service.
- [ ] User3 has been invited by email and hasn't registered.

#### Cases

- [ ] As a user who hasn't confirmed my email, logging in takes me to email confirmation.
    - As User1:
        - Log in.
            - **Confirm the app shows the email confirmation page.**
        - Go to `/friends`.
            - **Confirm the app takes you back to the email confirmation page.**

- [ ] As a user who hasn't accepted the Terms of Service, logging in takes me to them, and I can't skip past them.
    - As User2:
        - Log in.
            - **Confirm the app asks you to read and accept the Terms of Service.**
            - **Confirm the Terms show in full, sections A to P, each but P with its short version.**
        - Go to `/friends`.
            - **Confirm the app takes you back to the Terms of Service.**
        - Click "Accept Terms of Service".
            - **Confirm you land in the app.**
        - Log out and log back in.
            - **Confirm you aren't asked to accept the Terms of Service again.**

- [ ] As someone who has been invited but hasn't registered, I can't log in.
    - As an unauthenticated visitor:
        - Log in with User3's email address and any password.
            - **Confirm the log in fails with "Authentication failed.", the same as a wrong password.**
