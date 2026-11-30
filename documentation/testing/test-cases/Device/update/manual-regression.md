## [Update Device](documentation/testing/test-cases/Device/update/manual-regression.md)

Cases covering the device a session is using: registering the iOS and
Android apps for push notifications, and remembering whether a web browser may
show desktop notifications.

Asking for desktop notifications on the web is covered in
[Query Notification](documentation/testing/test-cases/Notification/query/).

### [Smoke Test](documentation/testing/test-cases/Device/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User1 has the iOS or Android app installed on two devices, and has push notifications turned on in their notification settings.

#### Cases

- [ ] As a user logged in on two devices, I get push notifications on both.
    - As User1:
        - Log in on both devices and allow notifications.
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm the push notification arrives on both devices.**

- [ ] As a user, I stop getting push notifications on a device after logging out of it.
    - As User1:
        - Log out on the first device.
    - As User2:
        - Comment on User1's post again.
    - As User1:
        - **Confirm the push notification arrives on the second device only.**

- [ ] As a user who declines notifications, the app works without them.
    - As User1, on a fresh install:
        - Log in, and decline notifications when asked.
            - **Confirm the app keeps working normally.**
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm no push notification arrives, and the notification shows in the app's notification menu.**
