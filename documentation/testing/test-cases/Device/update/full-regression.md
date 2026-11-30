## [Update Device](documentation/testing/test-cases/Device/update/full-regression.md)

Cases covering the device a session is using: registering the iOS and
Android apps for push notifications, and remembering whether a web browser may
show desktop notifications.

Asking for desktop notifications on the web is covered in
[Query Notification](documentation/testing/test-cases/Notification/query/).

### [Manual Regression](documentation/testing/test-cases/Device/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.

#### Cases

- [ ] As an unauthenticated visitor, I cannot register a device.
    - As an unauthenticated visitor:
        - Send device details.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, my device's details are kept with my session.
    - As User1:
        - Send device details, then send a push token.
            - **Confirm both are kept, the second added to the first.**

- [ ] As a user, invalid device details are refused.
    - As User1:
        - Send device details with a field that isn't text.
            - **Confirm the request is refused as invalid.**

### [Permissions](documentation/testing/test-cases/Device/update/permissions.md)
