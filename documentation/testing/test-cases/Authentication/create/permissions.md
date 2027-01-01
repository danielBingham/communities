## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/permissions.md)

Cases covering logging in.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has Multifactor Authentication enabled.
- [ ] User3 has been created and has been banned by a site moderator.
- [ ] User4 has been invited but hasn't registered.

#### Logging in

- [ ] A visitor **can** log in with the correct email and password. (covered: integration)
- [ ] A visitor **cannot** log in with an incorrect password. (covered: integration)
- [ ] A banned user **cannot** log in. (covered: integration)
- [ ] A user who's already logged in **cannot** log in again, as themselves or anyone else. (covered: integration)
- [ ] An invited user who hasn't registered **cannot** log in. (covered: e2e)
- [ ] A user locked out after too many failed attempts **cannot** log in until the lockout ends. (covered: integration)
- [ ] A user with Multifactor Authentication enabled **cannot** finish logging in with only their email and password. (covered: integration)
