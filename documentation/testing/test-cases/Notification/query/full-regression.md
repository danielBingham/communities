## [Query Notification](documentation/testing/test-cases/Notification/query/full-regression.md)

Cases covering the notification menu: listing your notifications, and new
ones arriving as they happen.

Each notification is triggered by another action, and those cases are with the
action. Notification settings are covered in
[Update User](documentation/testing/test-cases/User/update/).

### [Manual Regression](documentation/testing/test-cases/Notification/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 and User2 have been created, and each has notifications, some read
      and some unread.
- [ ] User3 has registered but hasn't confirmed their email.

#### Cases

- [ ] As an unauthenticated visitor, I cannot list notifications.
    - As an unauthenticated visitor:
        - Request the notification list.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user who hasn't confirmed my email, I cannot list notifications.
    - As User3:
        - Request the notification list.
            - **Confirm the request is refused as not authorized.**

- [ ] As a user, the notification list holds only my own notifications, read and unread.
    - As User1:
        - Request the notification list.
            - **Confirm every notification returned belongs to User1.**
            - **Confirm both read and unread notifications are returned, newest first.**

### [Permissions](documentation/testing/test-cases/Notification/query/permissions.md)
