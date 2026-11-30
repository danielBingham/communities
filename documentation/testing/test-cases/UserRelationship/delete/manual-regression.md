## [Delete UserRelationship](documentation/testing/test-cases/UserRelationship/delete/manual-regression.md)

Cases covering rejecting and cancelling friend requests, and removing friends.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.
- [ ] Two browser sessions are available, one logged in as each user.

#### Cases

- [ ] As a user, it doesn't matter which of us removes the friendship.
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the friend request.
            - **Confirm request accepted.**
    - As User1:
        - Remove User2 as a friend.
            - **Confirm relationship removed.**

- [ ] As a user, I can cancel a friend request I sent.
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - **Confirm friend request visible.**
    - As User1:
        - Cancel the friend request.
            - **Confirm removed.**
    - As User2:
        - **Confirm removed.**

- [ ] As two users, we can simultaneously remove each other without error.
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the request.
    - As User1 and User2 together:
        - With two browser windows open, one as User1 and one as User2,
          simultaneously remove each other as friends.
            - **Confirm no error occurs and the relationship is removed for both.**
