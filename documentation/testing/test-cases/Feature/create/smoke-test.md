## [Create Feature](documentation/testing/test-cases/Feature/create/smoke-test.md)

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

- [ ] As a site admin, I can insert a flag.
    - As the site admin:
        - Go to Admin, open "More" and click "Features".
        - Click "Insert" on the `example` flag.
            - **Confirm its status becomes "created".**
            - **Confirm "Insert" is no longer offered, and "Initialize" is.**
