## [Update Feature](documentation/testing/test-cases/Feature/update/full-regression.md)

Cases covering feature flags and the admin Features page, where site admins
move a flag through its lifecycle. See
[Add a Feature Flag](documentation/how-to/add-a-feature-flag.md) for what
each step runs.

The `example` flag is registered in the code but isn't in a new database, so
it's safe to move through its lifecycle on a local or staging environment.

### [Manual Regression](documentation/testing/test-cases/Feature/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] The `example` flag is "uninitialized" or hasn't been inserted, so its
      migration hasn't left an `example` table in the database.
- [ ] You can change the `features` table directly in the database.

#### Cases

- [ ] As a site admin, a flag that hasn't been inserted can't be changed.
    - In the database:
        - Delete the `example` flag's row from the `features` table, if it
          has one.
    - As the site admin:
        - Request to change the `example` flag's status to "initialized".
            - **Confirm the request is refused because the flag hasn't been created.**

- [ ] As a site admin, a change the flag's status doesn't allow is refused.
    - As the site admin:
        - Insert the `example` flag from the Features page.
        - Request to change its status to "enabled".
            - **Confirm the request is refused as an invalid status.**
            - **Confirm the flag's status is still "created".**

- [ ] As a site admin, a status that doesn't exist is refused.
    - As the site admin:
        - Request to change the `example` flag's status to "sideways".
            - **Confirm the request is refused as an invalid status.**

- [ ] As a site admin, a change needs a status.
    - As the site admin:
        - Request to change the `example` flag without a status.
            - **Confirm the request is refused because no status was given.**

- [ ] As a site admin, I can enable an initialized flag in one step.
    - As the site admin:
        - Initialize the `example` flag from the Features page.
        - Request to change its status to "enabled".
            - **Confirm its status becomes "enabled".**

- [ ] As a site admin, I can roll back an enabled flag in one step.
    - As the site admin:
        - Take the `example` flag to "enabled" from the Features page.
        - Request to change its status to "rolled-back".
            - **Confirm its status becomes "rolled-back".**

- [ ] As a site admin, a flag in the middle of a step can't be changed.
    - In the database:
        - Set the `example` flag's status to "migrating".
    - As the site admin:
        - Request to change the `example` flag's status to "disabled".
            - **Confirm the request is refused because a change is in progress.**
    - In the database:
        - Set the `example` flag's status back to "enabled".

### [Permissions](documentation/testing/test-cases/Feature/update/permissions.md)
