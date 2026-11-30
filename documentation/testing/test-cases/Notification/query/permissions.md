## [Query Notification](documentation/testing/test-cases/Notification/query/permissions.md)

Cases covering the notification menu: listing your notifications, and new
ones arriving as they happen.

Each notification is triggered by another action, and those cases are with the
action. Notification settings are covered in
[Update User](documentation/testing/test-cases/User/update/).

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created, and each has notifications.
- [ ] User3 has registered but hasn't confirmed their email.
- [ ] A site moderator has been created.

#### Notifications

- [ ] An unauthenticated visitor **cannot** list notifications.
- [ ] A user **can** list their own notifications.
- [ ] A user **cannot** see another user's notifications.
- [ ] A site moderator **cannot** see another user's notifications.
- [ ] A user who hasn't confirmed their email **cannot** list notifications.
