## [Delete Feature](documentation/testing/test-cases/Feature/delete/smoke-test.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

A flag can only be deleted once it has been fully committed: it's enabled and
it has been removed from the code. The Features page shows such a flag with
the status "cleaned".

### Smoke Test

No Smoke Test cases have been written yet.
