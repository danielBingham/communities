## [Read PostComment](documentation/testing/test-cases/PostComment/read/manual-regression.md)

Cases covering who can and cannot see post comments.

### [Smoke Test](documentation/testing/test-cases/PostComment/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is friends with User2, but not User1.
- [ ] User2 has made a PUBLIC feed post.
- [ ] User4 has been created and has commented on User2's PUBLIC post.
- [ ] User5 has been created and has commented on User2's PUBLIC post.

#### Cases

- [ ] As a user, I lose visibility of comments when a post's visibility changes to private.
    - As User1:
        - Create a public post.
    - As User3:
        - Comment on User1's post.
    - As User1:
        - Change visibility to private.
    - As User2:
        - Comment on User1's post.
    - As User3:
        - **Confirm no comment notification is recieved.**
        - Attempt to view User2's comment by direct link.
            - **Confirm not visible.**

#### Mentions

- [ ] As a user, I am notified when mentioned on a post I can see.
    - As User1:
        - Create a public post.
    - As User2:
        - Comment on User1's post and mention User3.
    - As User3:
        - **Confirm mention notification received.**
        - Click through the notification.
            - **Confirm comment is visible.**

- [ ] As a user, I am not notified when mentioned on a post I cannot see.
    - As User1:
        - Create a private post.
    - As User2:
        - Comment on User1's post and mention User3.
    - As User3:
        - **Confirm no mention notification.**
        - Attempt to visit direct link for the comment.
            - **Confirm not visible.**

#### Blocks

- [ ] As a user, I don't see comments from people on either side of a block with me.
    - As User1:
        - Block User4.
    - As User5:
        - Block User1.
    - As User1:
        - Open User2's PUBLIC post.
            - **Confirm neither User4's nor User5's comment is shown.**
    - As User3:
        - Open User2's PUBLIC post.
            - **Confirm both User4's and User5's comments are shown.**
