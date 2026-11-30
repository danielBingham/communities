## [Read Blocklist](documentation/testing/test-cases/Blocklist/read/full-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Smoke Test](documentation/testing/test-cases/Blocklist/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] `blocked-example.com` has been blocked.

#### Cases

- [ ] As a site admin, I can read a blocklist entry.
    - As the site admin:
        - Request the entry for `blocked-example.com`.
            - **Confirm it's returned with its domain, its notes and the site admin who created it.**

- [ ] As a site admin, an entry that doesn't exist is not found.
    - As the site admin:
        - Request a blocklist entry with an id that doesn't exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Blocklist/read/permissions.md)
