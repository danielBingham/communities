## [Query Feature](documentation/testing/test-cases/Feature/query/permissions.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] The `example` flag hasn't been inserted, so at least one flag isn't
      enabled.

#### Feature flags

- [ ] An unauthenticated visitor **can** list the enabled flags.
- [ ] An unauthenticated visitor **cannot** list flags that aren't enabled.
- [ ] A user **can** list the enabled flags.
- [ ] A user **cannot** list flags that aren't enabled.
- [ ] A site moderator **cannot** list flags that aren't enabled.
- [ ] A site admin **can** list every flag, including those that haven't been inserted.
