## [Read System](documentation/testing/test-cases/System/read/permissions.md)

Cases covering what the app loads before anything else: its version,
configuration and feature flags, the token that protects every change from
forged requests, and keeping the web app and mobile apps on the server's
version.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.

#### The app

- [ ] An unauthenticated visitor **can** load the app's initialization.
- [ ] An unauthenticated visitor **can** read the server's version.
- [ ] A user **cannot** make any change without the session's forgery protection token.
