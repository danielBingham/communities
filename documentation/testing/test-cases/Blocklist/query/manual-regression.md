## [Query Blocklist](documentation/testing/test-cases/Blocklist/query/manual-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Smoke Test](documentation/testing/test-cases/Blocklist/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] At least one domain has been blocked.

#### Cases

- [ ] As a site moderator, I can't see the blocklist.
    - As the site moderator:
        - Go to `/admin/blocklist`.
            - **Confirm none of the blocked domains are shown.**

- [ ] As a user, I can't reach the Blocklist page.
    - As User1:
        - Go to `/admin/blocklist`.
            - **Confirm the app takes you to the home page.**
