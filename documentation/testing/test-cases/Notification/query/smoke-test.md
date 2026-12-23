## [Query Notification](documentation/testing/test-cases/Notification/query/smoke-test.md)

Cases covering the notification menu: listing your notifications, and new
ones arriving as they happen.

Each notification is triggered by another action, and those cases are with the
action. Notification settings are covered in
[Update User](documentation/testing/test-cases/User/update/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.

#### Cases

- [ ] As a user, a new notification arrives without refreshing the page. (covered: e2e)
    - As User1:
        - Open the Feed page, and leave it open.
    - As User2:
        - Comment on User1's post.
    - As User1:
        - Without refreshing:
            - **Confirm the notification bell shows 1 unread notification.**
        - Open the notification menu.
            - **Confirm the newest notification says User2 commented on User1's post.**

- [ ] As a user, the notification menu lists my notifications, newest first. (covered: e2e)
    - As User2:
        - Comment on User1's post twice more.
    - As User1:
        - Open the notification menu.
            - **Confirm all three comment notifications are listed, the most recent first.**
            - **Confirm unread notifications look different from read ones.**
