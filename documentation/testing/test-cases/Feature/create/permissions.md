## [Create Feature](documentation/testing/test-cases/Feature/create/permissions.md)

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
- [ ] The `example` flag hasn't been inserted.

#### Feature flags

- [ ] An unauthenticated visitor **cannot** insert a flag.
- [ ] A user **cannot** insert a flag.
- [ ] A site moderator **cannot** insert a flag.
- [ ] A site admin **can** insert a flag the code registers.
