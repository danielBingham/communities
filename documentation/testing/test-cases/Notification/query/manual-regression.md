## [Query Notification](documentation/testing/test-cases/Notification/query/manual-regression.md)

Cases covering the notification menu: listing your notifications, and new
ones arriving as they happen.

Each notification is triggered by another action, and those cases are with the
action. Notification settings are covered in
[Update User](documentation/testing/test-cases/User/update/).

### [Smoke Test](documentation/testing/test-cases/Notification/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and has never received a notification.
- [ ] User1 has desktop notifications turned on in their notification settings.

#### Cases

- [ ] As a user with no notifications, the menu says so.
    - As User3:
        - Open the notification menu.
            - **Confirm it says "No notifications."**
            - **Confirm the bell shows no unread count.**

- [ ] As a user, a notification about something I can no longer see opens to a not found page.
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

- [ ] As a user on the web, I'm asked once whether to show desktop notifications.
    - As User1, in a browser that hasn't been asked before:
        - Open the notification menu.
            - **Confirm it asks "Show desktop notifications?" with "No" and "Yes".**
        - Choose "No".
            - **Confirm the question doesn't come back after reloading the page.**

- [ ] As a user on the web, a new notification shows as a desktop notification when I've allowed them.
    - As User1, in a browser that has allowed desktop notifications for the site:
        - Leave the Feed page open in a background tab.
    - As User2:
        - Comment on User1's PUBLIC post.
    - As User1:
        - **Confirm a desktop notification appears describing the comment.**
        - Click it.
            - **Confirm the browser switches to the app and opens the post.**
