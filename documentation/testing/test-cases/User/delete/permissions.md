## [Delete User](documentation/testing/test-cases/User/delete/permissions.md)

Cases covering user deletion.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

#### Accounts

- [ ] An unauthenticated visitor **cannot** delete a user.
- [ ] A user **can** delete their own account.
- [ ] A user **cannot** delete another user.
- [ ] A site moderator **cannot** delete another user.
- [ ] A site admin **can** delete another user.

- [ ] A banned user **cannot** delete their own account.
