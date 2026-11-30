## [Update Blocklist](documentation/testing/test-cases/Blocklist/update/permissions.md)

Cases covering the blocklist of email domains, managed from the admin
Blocklist page. No one can register, or be newly invited, with an email
address on a blocked domain. Those rules are also in the
[Create User](documentation/testing/test-cases/User/create/) matrix.

The Blocklist page has no way to edit an entry yet, so these cases use the
API. Only an entry's notes can change.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A site moderator and a site admin have been created.
- [ ] `blocked-example.com` has been blocked.

#### Blocklist

- [ ] An unauthenticated visitor **cannot** change a blocklist entry's notes.
- [ ] A user **cannot** change a blocklist entry's notes.
- [ ] A site moderator **cannot** change a blocklist entry's notes.
- [ ] A site admin **can** change a blocklist entry's notes.
