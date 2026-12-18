## [Delete User](documentation/testing/test-cases/User/delete/permissions.md)

Cases covering user deletion.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

#### Accounts

- [ ] An unauthenticated visitor **cannot** delete a user. (covered: integration)
- [ ] A user **can** delete their own account. (covered: integration)
- [ ] A user **cannot** delete another user. (covered: integration)
- [ ] A site moderator **cannot** delete another user. (covered: integration)
- [ ] A site admin **can** delete another user. (covered: integration)

- [ ] A banned user **cannot** delete their own account. (covered: integration)
