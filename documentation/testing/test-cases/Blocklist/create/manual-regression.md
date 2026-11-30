## [Create Blocklist](documentation/testing/test-cases/Blocklist/create/manual-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Smoke Test](documentation/testing/test-cases/Blocklist/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has registered with an email address on `later-example.com`.
- [ ] User1 has invited `invited@later-example.com`, who hasn't accepted.
- [ ] A site admin has been created.
- [ ] `blocked-example.com` has been blocked, and `later-example.com`
      hasn't.

#### Cases

- [ ] As a user, I can't invite someone on a blocked domain.
    - As User1:
        - Invite `friend@blocked-example.com`.
            - **Confirm the invitation is refused because the domain has been blocked.**

- [ ] As a user, I can still re-invite someone I invited before their domain was blocked.
    - As the site admin:
        - Block `later-example.com`.
    - As User1:
        - Invite `invited@later-example.com` again.
            - **Confirm the invitation is sent.**

- [ ] As a user who registered before my domain was blocked, I can still log in.
    - As User2:
        - Log out and log back in.
            - **Confirm you're logged in.**
