## [Read PostReaction](documentation/testing/test-cases/PostReaction/read/manual-regression.md)

Cases covering who can see the reactions on a post: the like and dislike
counts and the list of who reacted.

Reacting is covered in [Create PostReaction](documentation/testing/test-cases/PostReaction/create/). Likes
on comments are covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### [Smoke Test](documentation/testing/test-cases/PostReaction/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has made a PUBLIC feed post.
- [ ] User3, User4 and User5 have been created, and each has liked User2's
      post.
- [ ] User1 has blocked User3, and User4 has blocked User1.

#### Blocks

- [ ] As a user, I don't see reactions from people on either side of a block with me. (partially covered: integration)
    - NOTE: The Integration suite checks which reactions are sent, but not the
      counts and list the user interface makes from them.
    - As User1:
        - Open User2's post.
            - **Confirm it shows 1 like.**
        - Click on the reactions.
            - **Confirm only User5 is listed.**
    - As User2:
        - Open your post.
            - **Confirm it shows 3 likes, from User3, User4 and User5.**
