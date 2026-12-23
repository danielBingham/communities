## [Delete UserRelationship](documentation/testing/test-cases/UserRelationship/delete/smoke-test.md)

Cases covering rejecting and cancelling friend requests, and removing friends.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.

#### Cases

- [ ] As a user, I can reject a friend request. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Reject the friend request.
            - **Confirm friend request is removed from profile.**
            - **Confirm friend request is removed from "Friend Requests" view.**
