## [Delete Blocklist](documentation/testing/test-cases/Blocklist/delete/full-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Smoke Test](documentation/testing/test-cases/Blocklist/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, an entry that doesn't exist is not found.
    - As the site admin:
        - Request to delete a blocklist entry with an id that doesn't exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Blocklist/delete/permissions.md)
