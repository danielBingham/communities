## [Update Device](documentation/testing/test-cases/Device/update/smoke-test.md)

Cases covering the device a session is using: registering the iOS and
Android apps for push notifications, and remembering whether a web browser may
show desktop notifications.

Asking for desktop notifications on the web is covered in
[Query Notification](documentation/testing/test-cases/Notification/query/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User1 has the iOS or Android app installed, and has push notifications turned on in their notification settings.

#### Cases

- [ ] As a user of the mobile app, I get push notifications.
    - As User1, in the mobile app:
        - Log in, and allow notifications when asked.
        - Close the app.
    - As User2:
        - Comment on User1's post.
    - As User1:
        - **Confirm a push notification arrives describing the comment.**
        - Tap it.
            - **Confirm the app opens on the post.**
