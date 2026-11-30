## [Read System](documentation/testing/test-cases/System/read/smoke-test.md)

Cases covering what the app loads before anything else: its version,
configuration and feature flags, the token that protects every change from
forged requests, and keeping the web app and mobile apps on the server's
version.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A new version of the app has just been released.
- [ ] User1 has the web app open in a browser, and the iOS or Android app installed, both loaded before the release.

#### Cases

- [ ] As a user, the web app updates itself to a new release.
    - As User1, in the browser tab opened before the release:
        - Navigate to another page.
            - **Confirm the page reloads and the app is now on the new version.**

- [ ] As a user, the mobile app updates itself to a new release without a store update.
    - As User1, in the mobile app opened before the release:
        - Navigate to another page.
            - **Confirm the app downloads the new version and switches to it.**
