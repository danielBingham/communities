## [Query Blocklist](documentation/testing/test-cases/Blocklist/query/full-regression.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### [Manual Regression](documentation/testing/test-cases/Blocklist/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] More than 20 domains have been blocked.

#### Cases

- [ ] As a site admin, I can page through a long blocklist.
    - NOTE: This case covers a current bug.
    - As the site admin:
        - Go to the Blocklist page.
            - **Confirm the first 20 domains show, oldest first.**
        - Go to the next page.
            - **Confirm the rest of the domains show.**

### [Permissions](documentation/testing/test-cases/Blocklist/query/permissions.md)
