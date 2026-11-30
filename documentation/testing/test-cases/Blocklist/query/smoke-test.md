## [Query Blocklist](documentation/testing/test-cases/Blocklist/query/smoke-test.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Smoke Test

#### Pre-requisites

- [ ] A site admin has been created.
- [ ] At least one domain has been blocked.

#### Cases

- [ ] As a site admin, I can see the blocked domains.
    - As the site admin:
        - Go to Admin, open "More" and click "Blocklist".
            - **Confirm a table with the columns Creator, Domain, Notes, Created On and Updated On.**
            - **Confirm each blocked domain has a row showing who blocked it, its notes, and when it was created and last updated.**
