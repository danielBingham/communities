## [Update Feature](documentation/testing/test-cases/Feature/update/manual-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Smoke Test](documentation/testing/test-cases/Feature/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] The `example` flag has been inserted, and its status is "created" or
      "uninitialized".

#### Cases

- [ ] As a site admin, each control is only offered when the flag's status allows it.
    - As the site admin:
        - Go to the Features page and find the `example` flag.
            - **Confirm only "Initialize" is offered.**
        - Click "Initialize".
            - **Confirm only "Uninitialize" and "Migrate" are offered.**
        - Click "Migrate".
            - **Confirm only "Enable" and "Rollback" are offered.**
        - Click "Enable".
            - **Confirm only "Disable" is offered.**
        - Click "Disable".
            - **Confirm only "Enable" and "Rollback" are offered.**
        - Click "Rollback".
            - **Confirm only "Migrate" and "Uninitialize" are offered.**
        - Click "Uninitialize".
            - **Confirm only "Initialize" is offered.**
