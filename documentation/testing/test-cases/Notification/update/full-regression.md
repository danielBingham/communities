## [Update Notification](documentation/testing/test-cases/Notification/update/full-regression.md)

Cases covering marking notifications read, one at a time or all at once.

### [Manual Regression](documentation/testing/test-cases/Notification/update/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 and User2 have been created, and each has unread notifications.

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

### [Permissions](documentation/testing/test-cases/Notification/update/permissions.md)
