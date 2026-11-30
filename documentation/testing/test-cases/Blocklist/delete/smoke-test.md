## [Delete Blocklist](documentation/testing/test-cases/Blocklist/delete/smoke-test.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] `blocked-example.com` has been blocked.

#### Cases

- [ ] As a site admin, I can unblock a domain.
    - As the site admin:
        - Go to Admin, open "More" and click "Blocklist".
        - Open the menu on `blocked-example.com`'s row and click "Delete".
            - **Confirm `blocked-example.com` is removed from the list.**
    - As an unauthenticated visitor:
        - Register with `someone@blocked-example.com`.
            - **Confirm registration isn't refused because of the domain.**
