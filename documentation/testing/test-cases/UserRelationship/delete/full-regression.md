## [Delete UserRelationship](documentation/testing/test-cases/UserRelationship/delete/full-regression.md)

Cases covering rejecting and cancelling friend requests, and removing friends.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.
- [ ] Two browser sessions are available, one logged in as each user.
- [ ] User4 has been created and has made a PRIVATE feed post.
- [ ] User3 has been created, is friends with User4, and has made a PRIVATE
      feed post.
- [ ] User5 has been created, is friends with User4, and has set "Who can see
      your mutual friends?" to "Anyone".
- [ ] User6 has been created and has been blocked by User4.
- [ ] User7 has been created and is friends with User4 and User5.

#### Cases

- [ ] As a user, it doesn't matter which of us removes the friendship. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the friend request.
            - **Confirm request accepted.**
    - As User1:
        - Remove User2 as a friend.
            - **Confirm relationship removed.**

- [ ] As a user, I can cancel a friend request I sent. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - **Confirm friend request visible.**
    - As User1:
        - Cancel the friend request.
            - **Confirm removed.**
    - As User2:
        - **Confirm removed.**

- [ ] As two users, we can simultaneously remove each other without error. (covered: e2e)
    - As User1:
        - Send User2 a friend request.
    - As User2:
        - Accept the request.
    - As User1 and User2 together:
        - With two browser windows open, one as User1 and one as User2,
          simultaneously remove each other as friends.
            - **Confirm no error occurs and the relationship is removed for both.**

#### Unfriending

- [ ] As a user, unfriending someone ends our access to each other's private posts. (covered: e2e)
    - As User4:
        - Open User3's PRIVATE post.
            - **Confirm the post shows.**
        - Go to User3's profile and click "Remove".
        - Open User3's PRIVATE post again.
            - **Confirm the post isn't found.**
            - **Confirm User3's PRIVATE post isn't in your feed.**
    - As User3:
        - Open User4's PRIVATE post.
            - **Confirm the post isn't found.**
            - **Confirm User4's PRIVATE post isn't in your feed.**

- [ ] As a user, unfriending someone removes our mutual friends. (covered: e2e)
    - As User4:
        - Go to User5's profile.
            - **Confirm it shows "1 mutual friend", and clicking it lists User7.**
    - As User7:
        - Remove User5 as a friend.
    - As User4:
        - After a few seconds, reload User5's profile.
            - **Confirm it no longer shows a mutual friend.**

#### Unblocking

- [ ] As a user, I can unblock someone, after confirming, and then we can see each other and send friend requests. (covered: e2e)
    - As User4:
        - Go to User6's profile and click "Unblock".
            - **Confirm the app asks whether you're sure you want to unblock User6, and explains that they'll be able to see your public posts and send you a friend request.**
        - Click "Yes".
            - **Confirm the profile offers "Block" and "Add Friend".**
    - As User6:
        - Search for User4 on the Discover Friends page.
            - **Confirm User4 is found.**
        - Go to User4's profile and click "Add Friend".
            - **Confirm the button changes to "Cancel", since the request was sent.**

### [Permissions](documentation/testing/test-cases/UserRelationship/delete/permissions.md)
