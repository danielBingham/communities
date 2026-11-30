## [Query Blocklist](documentation/testing/test-cases/Blocklist/query/permissions.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] At least one domain has been blocked.

#### Blocklist

- [ ] An unauthenticated visitor **cannot** list the blocked domains.
- [ ] A user **cannot** list the blocked domains.
- [ ] A site moderator **cannot** list the blocked domains.
- [ ] A site admin **can** list the blocked domains.
