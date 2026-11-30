## [Update Notification](documentation/testing/test-cases/Notification/update/manual-regression.md)

Cases covering marking notifications read, one at a time or all at once.

### [Smoke Test](documentation/testing/test-cases/Notification/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User1 is logged in on two devices or browsers.

#### Cases

- [ ] As a user, a notification I've read stays read everywhere.
    - As User2:
        - Comment on User1's post.
    - As User1, on the first device:
        - Open the comment notification.
    - As User1, on the second device:
        - Reload the page and open the notification menu.
            - **Confirm the notification shows as read, and isn't counted as unread.**
