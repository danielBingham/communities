## [Read Authentication: Session](documentation/testing/test-cases/Authentication/read/manual-regression.md)

Cases covering reading the current session.

### [Smoke Test](documentation/testing/test-cases/Authentication/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has registered.
- [ ] User1 has the iOS or Android app installed.

#### Cases

#### Mobile apps

- [ ] As a user of the mobile app, I stay logged in when I close and reopen it.
    - As User1, in the mobile app:
        - Log in.
        - Close the app completely, and reopen it.
            - **Confirm you're still logged in, on your feed.**

- [ ] As a user of the mobile app, logging out ends the session I'd kept.
    - As User1, in the mobile app:
        - Log out.
        - Close the app completely, and reopen it.
            - **Confirm the app shows the log in form.**

- [ ] As a user of the mobile app, the app returns to the log in form when my session ends elsewhere.
    - As User1, in the mobile app:
        - Log in.
    - As User1, on the web:
        - Reset your password, which ends all of your sessions.
    - As User1, in the mobile app:
        - Pull to refresh, or open any page.
            - **Confirm the app returns to the log in form.**
