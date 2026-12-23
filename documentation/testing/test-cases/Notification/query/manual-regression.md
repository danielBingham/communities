## [Query Notification](documentation/testing/test-cases/Notification/query/manual-regression.md)

Cases covering the notification menu: listing your notifications, and new
ones arriving as they happen.

Each notification is triggered by another action, and those cases are with the
action. Notification settings are covered in
[Update User](documentation/testing/test-cases/User/update/).

### [Smoke Test](documentation/testing/test-cases/Notification/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User1 has desktop notifications turned on in their notification settings.

#### Desktop notifications

- [ ] As a user on the web, a new notification shows as a desktop notification when I've allowed them. (partially covered: e2e)
    - NOTE: The end-to-end test checks the notification the app makes, and that
      clicking it opens the post. That the operating system shows it, and that
      clicking it brings the browser to the front, need a person.
    - As User1, in a browser that has allowed desktop notifications for the site:
        - Leave the Feed page open in a background tab.
    - As User2:
        - Comment on User1's PUBLIC post.
    - As User1:
        - **Confirm a desktop notification appears describing the comment.**
        - Click it.
            - **Confirm the browser switches to the app and opens the post.**
