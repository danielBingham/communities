## [Update Notification](documentation/testing/test-cases/Notification/update/smoke-test.md)

Cases covering marking notifications read, one at a time or all at once.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.

#### Cases

- [ ] As a user, opening a notification takes me to what it's about and marks it read. (covered: e2e)
    - As User2:
        - Comment on User1's post.
    - As User1:
        - Open the notification menu and click the comment notification.
            - **Confirm the post opens.**
            - **Confirm the bell's unread count goes down by one.**
        - Open the notification menu again.
            - **Confirm the notification now shows as read.**

- [ ] As a user, I can mark all my notifications read. (covered: e2e)
    - As User2:
        - Comment on User1's post three times.
    - As User1:
        - Open the notification menu.
            - **Confirm the bell shows 3 unread.**
        - Choose "Mark All Read".
            - **Confirm every notification shows as read, and the bell shows no unread count.**
