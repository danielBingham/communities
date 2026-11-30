## [Read Blocklist](documentation/testing/test-cases/Blocklist/read/permissions.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] `blocked-example.com` has been blocked.

#### Blocklist

- [ ] An unauthenticated visitor **cannot** read a blocklist entry.
- [ ] A user **cannot** read a blocklist entry.
- [ ] A site moderator **cannot** read a blocklist entry.
- [ ] A site admin **can** read a blocklist entry.
