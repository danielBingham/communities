## [Delete Feature](documentation/testing/test-cases/Feature/delete/permissions.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

A flag can only be deleted once it has been fully committed: it's enabled and
it has been removed from the code. The Features page shows such a flag with
the status "cleaned".

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] In the database, a flag named `old-flag` has been added to the
      `features` table with the status "enabled". The code doesn't register
      it.

#### Feature flags

- [ ] An unauthenticated visitor **cannot** delete a flag.
- [ ] A user **cannot** delete a flag.
- [ ] A site moderator **cannot** delete a flag.
- [ ] A site admin **can** delete an enabled flag the code no longer registers.
- [ ] A site admin **cannot** delete a flag the code still registers.
