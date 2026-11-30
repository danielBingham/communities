## [Create UserRelationship](documentation/testing/test-cases/UserRelationship/create/smoke-test.md)

Cases covering sending friend requests and blocking users.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.

#### Cases

- [ ] As a user, I can send a friend request.
    - As User1:
        - Send User2 a friend request.
            - **Confirm request shows on "Friend Requests" view.**
            - **Confirm "Cancel Request" shows on User2's profile.**
    - As User2:
        - **Confirm friend request notification received.**
            - **Confirm request shows on "Friend Requests" view.**
            - **Confirm "Accept" or "Reject" show on User1's profile.**
    - As User1:
        - Cancel the request.
            - **Confirm request removed.**
