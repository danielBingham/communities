## [Query Feature](documentation/testing/test-cases/Feature/query/full-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Manual Regression](documentation/testing/test-cases/Feature/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] The `example` flag hasn't been inserted.

#### Cases

- [ ] As a user or a visitor without an account, the flag list holds only enabled flags.
    - As an unauthenticated visitor, and then as User1:
        - Request the list of feature flags.
            - **Confirm every flag returned is enabled.**
            - **Confirm the `example` flag isn't returned.**

### [Permissions](documentation/testing/test-cases/Feature/query/permissions.md)
