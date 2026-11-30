## [Update Device](documentation/testing/test-cases/Device/update/permissions.md)

Cases covering the device a session is using: registering the iOS and
Android apps for push notifications, and remembering whether a web browser may
show desktop notifications.

Asking for desktop notifications on the web is covered in
[Query Notification](documentation/testing/test-cases/Notification/query/).

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created and are logged in.

#### Devices

- [ ] An unauthenticated visitor **cannot** register a device.
- [ ] A user **can** register the device for their own session.
- [ ] A user **cannot** register a device for another user's session.
