## [Read System](documentation/testing/test-cases/System/read/full-regression.md)

Cases covering what the app loads before anything else: its version,
configuration and feature flags, the token that protects every change from
forged requests, and keeping the web app and mobile apps on the server's
version.

### [Manual Regression](documentation/testing/test-cases/System/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.

#### Cases

- [ ] As a visitor, loading the app gives me its version, configuration, feature flags and a forgery protection token.
    - As an unauthenticated visitor:
        - Request the app's initialization.
            - **Confirm it returns the server's version, its configuration, the feature flags, and a token.**
        - Request the initialization again in the same session.
            - **Confirm the token is the same.**

- [ ] As a visitor, I can ask for the server's version.
    - As an unauthenticated visitor:
        - Request the version.
            - **Confirm the server's version is returned.**

- [ ] As a user, a change made without the forgery protection token is refused.
    - As User1:
        - Make a post without sending the session's token.
            - **Confirm the request is refused as a possible forgery.**
        - Make a post sending a token that isn't the session's.
            - **Confirm the request is refused as a possible forgery.**
        - Make a post sending the session's token.
            - **Confirm the post is made.**

- [ ] As a user, a change made in a session with no token is refused as expired.
    - As User1:
        - Log out, and without loading the app again, try to make a change.
            - **Confirm the request is refused because the session expired.**

- [ ] As a user, reading doesn't need the forgery protection token.
    - As User1:
        - Request the feed without sending the token.
            - **Confirm the feed is returned.**

### [Permissions](documentation/testing/test-cases/System/read/permissions.md)
