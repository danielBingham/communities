## [Delete Feature](documentation/testing/test-cases/Feature/delete/full-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

A flag can only be deleted once it has been fully committed: it's enabled and
it has been removed from the code. The Features page shows such a flag with
the status "cleaned".

### [Smoke Test](documentation/testing/test-cases/Feature/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] In the database, a flag named `old-flag` has been added to the
      `features` table with the status "enabled". The code doesn't register
      it.

#### Cases

- [ ] As a site admin, I can delete a flag that's been removed from the code.
    - As the site admin:
        - Go to Admin, open "More" and click "Features".
            - **Confirm `old-flag` shows the status "cleaned", and only "Delete" is offered.**
        - Click "Delete" on `old-flag`, and reload the page.
            - **Confirm `old-flag` is no longer listed.**

- [ ] As a site admin, I can't delete a flag the code still registers.
    - As the site admin:
        - Request to delete the `video-uploads` flag.
            - **Confirm the request is refused because the flag hasn't been fully committed.**
            - **Confirm `video-uploads` is still listed on the Features page as "enabled".**

- [ ] As a site admin, a flag that doesn't exist is not found.
    - As the site admin:
        - Request to delete a flag named `no-such-flag`.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Feature/delete/permissions.md)
