## [Update Authentication: Multifactor Authentication](documentation/testing/test-cases/Authentication/update/permissions.md)

Cases covering completing a log in with Multifactor Authentication.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has Multifactor Authentication enabled,
      with their recovery codes saved.
- [ ] User2 has been created and doesn't have Multifactor Authentication enabled.

#### Multifactor Authentication at log in

- [ ] A user mid-way through logging in **can** finish with a valid TOTP token. (covered: integration)
- [ ] A user mid-way through logging in **can** finish with a valid recovery code. (covered: integration)
- [ ] A visitor who hasn't entered an email and password **cannot** submit a TOTP token or recovery code. (covered: integration)
- [ ] A fully logged in user who isn't setting up Multifactor Authentication **cannot** submit a verification. (covered: integration)

#### Multifactor Authentication setup

- [ ] A logged in user setting up Multifactor Authentication **can** confirm it with a valid TOTP token.
