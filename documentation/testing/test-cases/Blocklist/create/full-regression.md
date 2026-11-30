## [Create Blocklist](documentation/testing/test-cases/Blocklist/create/full-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Manual Regression](documentation/testing/test-cases/Blocklist/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] `blocked-example.com` has been blocked.

#### Cases

- [ ] As a site admin, I can't block a domain twice.
    - As the site admin:
        - Click "Add Domain", enter `blocked-example.com` and submit.
            - **Confirm the app says `blocked-example.com` is already in the blocklist.**
            - **Confirm the domain is listed only once.**

- [ ] As a site admin, blocking needs a domain.
    - As the site admin:
        - Click "Add Domain", leave the domain empty and submit.
            - **Confirm the form shows an error on the domain, and nothing is added.**

- [ ] As a site admin, a domain is entered in lowercase.
    - As the site admin:
        - Click "Add Domain" and type `Upper-Example.COM`.
            - **Confirm the field shows `upper-example.com`.**

### [Permissions](documentation/testing/test-cases/Blocklist/create/permissions.md)
