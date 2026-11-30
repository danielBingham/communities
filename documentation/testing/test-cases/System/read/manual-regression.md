## [Read System](documentation/testing/test-cases/System/read/manual-regression.md)

Cases covering what the app loads before anything else: its version,
configuration and feature flags, the token that protects every change from
forged requests, and keeping the web app and mobile apps on the server's
version.

### [Smoke Test](documentation/testing/test-cases/System/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User1 is logged in in two browser tabs.

#### Cases

- [ ] As a user, an action after my session ended tells me to log back in.
    - As User1, in the first tab:
        - Log out.
    - As User1, in the second tab:
        - Without reloading, try to make a post.
            - **Confirm the app says the session expired, and to refresh and log back in.**
            - **Confirm the post isn't made.**
