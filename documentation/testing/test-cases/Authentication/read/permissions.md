## [Read Authentication: Session](documentation/testing/test-cases/Authentication/read/permissions.md)

Cases covering reading the current session.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has Multifactor Authentication enabled.

#### Sessions

- [ ] A logged in user **can** read their own session. (covered: integration)
- [ ] An unauthenticated visitor **can** read an empty session. (covered: integration)
- [ ] A user mid-way through a Multifactor Authentication log in **can** read only a pending session. (covered: integration)
- [ ] A user **cannot** read a session after logging out of it. (covered: integration)
