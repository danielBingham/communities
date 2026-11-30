## [Update Blocklist](documentation/testing/test-cases/Blocklist/update/full-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

The Blocklist page has no way to edit an entry yet, so these cases use the
API. Only an entry's notes can change.

### [Smoke Test](documentation/testing/test-cases/Blocklist/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] `blocked-example.com` and `other-example.com` have been blocked.

#### Cases

- [ ] As a site admin, I can change an entry's notes.
    - As the site admin:
        - Request to change the notes on `blocked-example.com`'s entry.
            - **Confirm the entry is returned with the new notes.**
        - Go to the Blocklist page.
            - **Confirm `blocked-example.com` shows the new notes and today's date as Updated On.**

- [ ] As a site admin, I can't change an entry's domain.
    - As the site admin:
        - Request to change `blocked-example.com`'s entry to the domain `changed-example.com`.
            - **Confirm the request is refused as invalid, and the entry is unchanged.**

- [ ] As a site admin, a change has to name the entry it's for.
    - As the site admin:
        - Request to change `blocked-example.com`'s entry, with `other-example.com`'s id in the body.
            - **Confirm the request is refused as invalid, and neither entry is changed.**

- [ ] As a site admin, an entry that doesn't exist is not found.
    - As the site admin:
        - Request to change an entry with an id that doesn't exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Blocklist/update/permissions.md)
