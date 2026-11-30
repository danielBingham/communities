## [Create Blocklist](documentation/testing/test-cases/Blocklist/create/smoke-test.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] `blocked-example.com` hasn't been blocked.

#### Cases

- [ ] As a site admin, I can block a domain.
    - As the site admin:
        - Go to Admin, open "More" and click "Blocklist".
        - Click "Add Domain", enter `blocked-example.com` and a note, and submit.
            - **Confirm `blocked-example.com` shows in the list, with you as its creator, your note and today's date.**
    - As an unauthenticated visitor:
        - Try to register with `someone@blocked-example.com`.
            - **Confirm registration is refused because the domain has been blocked.**
