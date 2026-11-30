## [Update Notification](documentation/testing/test-cases/Notification/update/permissions.md)

Cases covering marking notifications read, one at a time or all at once.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created, and each has unread notifications.
- [ ] A site moderator has been created.

#### Notifications

- [ ] An unauthenticated visitor **cannot** mark a notification read.
- [ ] A user **can** mark their own notifications read.
- [ ] A user **cannot** mark another user's notification read.
- [ ] A site moderator **cannot** mark another user's notification read.
