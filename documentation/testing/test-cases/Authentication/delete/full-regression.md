## [Delete Authentication: Log Out](documentation/testing/test-cases/Authentication/delete/full-regression.md)

Cases covering logging out.

### [Smoke Test](documentation/testing/test-cases/Authentication/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app enrolled.
- [ ] User2 has been registered and has been banned by a site moderator.

#### Log out

- [ ] As a user, logging out succeeds even when I was never logged in. (covered: integration)
    - As unauthenticated user:
        - Trigger a log out without having logged in.
            - **Confirm the request succeeds rather than erroring.**

- [ ] As a user, logging out closes that session's WebSockets, and leaves my other devices' open. (covered: integration)
    - As User1:
        - Log in on two devices, with the app open in two tabs on the first.
        - Open each tab's Network panel, and find its `/socket` connection.
        - Log out in one of the first device's tabs.
            - **Confirm the `/socket` connection closes in both of the first device's tabs.**
            - **Confirm the second device's stays open.**

### [Permissions](documentation/testing/test-cases/Authentication/delete/permissions.md)
