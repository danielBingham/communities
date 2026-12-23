## [Update UserRelationship](documentation/testing/test-cases/UserRelationship/update/full-regression.md)

Cases covering accepting friend requests.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and isn't friends with User1.
- [ ] User3 has been created, is friends with User2, and has set "Who can see
      your mutual friends?" to "Anyone".

#### Cases

- [ ] As a user, I'm notified when my friend request is accepted. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the friend request.
    - As User1:
        - **Confirm a notification that User2 accepted your friend request is received.**
        - Open the notification.
            - **Confirm it opens User2's profile.**

- [ ] As a user, accepting a friend request adds our mutual friends. (covered: e2e)
    - As User1:
        - Remove User2 as a friend, then send User2 a friend request again.
        - Go to User3's profile.
            - **Confirm it shows no mutual friends.**
    - As User2:
        - Accept the friend request.
    - As User1:
        - After a few seconds, reload User3's profile.
            - **Confirm it shows "1 mutual friend", and clicking it lists User2.**

### [Permissions](documentation/testing/test-cases/UserRelationship/update/permissions.md)
