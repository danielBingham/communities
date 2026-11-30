## [Create Feature](documentation/testing/test-cases/Feature/create/full-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Smoke Test](documentation/testing/test-cases/Feature/create/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] The `example` flag has been inserted.

#### Cases

- [ ] As a site admin, I can't insert a flag twice.
    - As the site admin:
        - Request to insert the `example` flag.
            - **Confirm the request is refused because the flag has already been inserted.**

- [ ] As a site admin, I can't insert a flag the code doesn't register.
    - As the site admin:
        - Request to insert a flag named `no-such-flag`.
            - **Confirm a not found result.**

- [ ] As a site admin, inserting a flag needs its name.
    - As the site admin:
        - Request to insert a flag without a name.
            - **Confirm the request is refused as missing input.**

### [Permissions](documentation/testing/test-cases/Feature/create/permissions.md)
