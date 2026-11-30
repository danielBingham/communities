## [Create User](documentation/testing/test-cases/User/create/permissions.md)

Cases covering creating a user: registering, registering from an
invitation, and confirming an email address.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has been banned by a site admin.
- [ ] User3 has registered but hasn't confirmed their email.
- [ ] A domain has been added to the site's blocklist.
- [ ] An email client (mailinator) is available for the addresses under test.

#### Registration

- [ ] An unauthenticated visitor **can** register an account.
- [ ] A visitor who doesn't confirm they meet the minimum age **cannot** register.
- [ ] A visitor **cannot** register with the email address of a banned user.
- [ ] A visitor **cannot** register with an email address on a blocklisted domain.

#### Invitations

- [ ] A user **can** invite someone by email.
- [ ] A user **cannot** invite their own email address.
- [ ] A user **cannot** invite the email address of a banned user.
- [ ] A user **cannot** invite an email address on a blocklisted domain.
- [ ] A user who hasn't confirmed their email **cannot** invite someone.

#### Email confirmation

- [ ] A user **can** confirm their email with the link sent to them.
- [ ] A user logged in as someone else **cannot** use another user's confirmation link.
