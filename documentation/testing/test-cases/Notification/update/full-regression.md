## [Update Notification](documentation/testing/test-cases/Notification/update/full-regression.md)

Cases covering marking notifications read, one at a time or all at once.

### [Smoke Test](documentation/testing/test-cases/Notification/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 and User2 have been created, and each has unread notifications.
- [ ] User1 has made a PUBLIC feed post, and is friends with User2.
- [ ] User1 is logged in on two devices or browsers.

#### Cases

- [ ] As an unauthenticated visitor, I cannot mark notifications read.
    - As an unauthenticated visitor:
        - Attempt to mark a notification read, then to mark a batch read.
            - **Confirm each request is refused as unauthenticated.**

- [ ] As a user, I cannot mark another user's notification read.
    - As User1:
        - Attempt to mark one of User2's notifications read.
            - **Confirm a not found result.**
        - Attempt to mark a batch containing one of User2's notifications read.
            - **Confirm the request is refused, and none of the batch is marked read.**

- [ ] As a user, a notification that doesn't exist is not found.
    - As User1:
        - Attempt to mark a notification id that doesn't exist read.
            - **Confirm a not found result.**

- [ ] As a user, a notification I've read stays read everywhere. (covered: e2e)
    - As User2:
        - Comment on User1's post.
    - As User1, on the first device:
        - Open the comment notification.
    - As User1, on the second device:
        - Reload the page and open the notification menu.
            - **Confirm the notification shows as read, and isn't counted as unread.**

### [Permissions](documentation/testing/test-cases/Notification/update/permissions.md)
