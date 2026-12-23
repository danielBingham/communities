## [Update UserRelationship](documentation/testing/test-cases/UserRelationship/update/smoke-test.md)

Cases covering accepting friend requests.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.

#### Cases

- [ ] As a user, I can accept a friend request and later remove the friend. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the friend request.
            - **Confirm request accepted.**
        - Remove User1 as a friend.
            - **Confirm relationship removed.**
