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
- [ ] User1 has made a PRIVATE feed post, and is friends with User2.
- [ ] User3 has registered but hasn't confirmed their email.
- [ ] User4 has been created and has never received a notification.

#### Cases

- [ ] As an unauthenticated visitor, I cannot list notifications.
    - As an unauthenticated visitor:
        - Request the notification list.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user who hasn't confirmed my email, I cannot list notifications.
    - As User3:
        - Request the notification list.
            - **Confirm the request is refused as not authorized.**

- [ ] As a user, the notification list holds only my own notifications, read and unread. (covered: e2e)
    - As User1:
        - Request the notification list.
            - **Confirm every notification returned belongs to User1.**
            - **Confirm both read and unread notifications are returned, newest first.**

- [ ] As a user with no notifications, the menu says so. (covered: e2e)
    - As User4:
        - Open the notification menu.
            - **Confirm it says "No notifications."**
            - **Confirm the bell shows no unread count.**

- [ ] As a user, a notification about something I can no longer see opens to a not found page. (covered: e2e)
    - As User2:
        - Comment on User1's PRIVATE post.
    - As User1:
        - Comment on the same post.
    - As User2:
        - **Confirm a notification of User1's comment is received.**
    - As User1:
        - Remove User2 as a friend.
    - As User2:
        - Open the notification.
            - **Confirm a not found page renders, not an error.**

#### Desktop notifications

- [ ] As a user on the web, I'm asked once whether to show desktop notifications. (covered: e2e)
    - As User1, in a browser that hasn't been asked before:
        - Open the Feed page.
            - **Confirm it asks "Show desktop notifications?" with "No" and "Yes", under the notification bell.**
        - Choose "No".
            - **Confirm the question doesn't come back after reloading the page.**

### [Permissions](documentation/testing/test-cases/Notification/query/permissions.md)
