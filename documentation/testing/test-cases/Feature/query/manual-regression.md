## [Query Feature](documentation/testing/test-cases/Feature/query/manual-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Smoke Test](documentation/testing/test-cases/Feature/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.

#### Cases

- [ ] As a site moderator, I'm not shown the Features page.
    - As the site moderator:
        - Go to Admin and open "More".
            - **Confirm there's no "Features" link.**
        - Go to `/admin/features`.
            - **Confirm no feature flags are shown.**

- [ ] As a user, I can't reach the Features page.
    - As User1:
        - Go to `/admin/features`.
            - **Confirm the app takes you to the home page.**
