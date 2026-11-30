## [Read Feature](documentation/testing/test-cases/Feature/read/full-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Smoke Test](documentation/testing/test-cases/Feature/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] The `example` flag hasn't been inserted.

#### Cases

- [ ] As anyone, I can read an enabled flag.
    - As an unauthenticated visitor, and then as User1:
        - Request the `video-uploads` flag.
            - **Confirm it's returned with the status "enabled".**

- [ ] As a site admin, I can read a flag that isn't enabled.
    - As the site admin:
        - Request the `example` flag.
            - **Confirm it's returned with the status "uncreated".**

- [ ] As a user, a flag that isn't enabled is not found.
    - As User1, and then as the site moderator:
        - Request the `example` flag.
            - **Confirm a not found result.**

- [ ] As a site admin, a flag that doesn't exist is not found.
    - As the site admin:
        - Request a flag named `no-such-flag`.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Feature/read/permissions.md)
