## [Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/manual-regression.md)

Cases covering GroupPost deletion.  Who can delete the posts in a group?

Removing a post as a moderation action is covered in
[Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User3 as a member
      and other members who can comment on and react to posts.

#### Cases

- [ ] As a post author, deleting a group post removes its comments and reactions.
    - As User3:
        - Create a post in Public Group, have members comment on and react to it.
        - Delete the post.
            - **Confirm the post, its comments and its reactions are all gone.**
            - **Confirm the group's post count updates.**
