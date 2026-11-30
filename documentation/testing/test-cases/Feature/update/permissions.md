## [Update Feature](documentation/testing/test-cases/Feature/update/permissions.md)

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
- [ ] The `example` flag has been inserted.

#### Feature flags

- [ ] An unauthenticated visitor **cannot** change a flag's status.
- [ ] A user **cannot** change a flag's status.
- [ ] A site moderator **cannot** change a flag's status.
- [ ] A site admin **can** change a flag's status.
