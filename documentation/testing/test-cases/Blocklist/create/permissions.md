## [Create Blocklist](documentation/testing/test-cases/Blocklist/create/permissions.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.

#### Blocklist

- [ ] An unauthenticated visitor **cannot** block a domain.
- [ ] A user **cannot** block a domain.
- [ ] A site moderator **cannot** block a domain.
- [ ] A site admin **can** block a domain.
- [ ] A site admin **cannot** block a domain in another user's name.
