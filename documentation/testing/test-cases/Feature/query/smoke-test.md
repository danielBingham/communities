## [Query Feature](documentation/testing/test-cases/Feature/query/smoke-test.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] The `example` flag hasn't been inserted.

#### Cases

- [ ] As a site admin, I can see every feature flag and its status.
    - As the site admin:
        - Go to Admin, open "More" and click "Features".
            - **Confirm there's a row for each flag, with its name, its status and its migration controls.**
            - **Confirm the `example` flag shows the status "uncreated".**
