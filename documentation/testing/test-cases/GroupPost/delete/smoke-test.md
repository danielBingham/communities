## [Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/smoke-test.md)

Cases covering GroupPost deletion.  Who can delete the posts in a group?

Removing a post as a moderation action is covered in
[Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/).

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User2 has been created and added as a moderator of Public Group.
- [ ] User3 has been created and added as a member of Public Group.
- [ ] User7 has been created and is a non-member of Public Group.

#### Cases

- [ ] As a post author, I can delete my own group post. (covered: e2e)
    - As User3:
        - Create a post in Public Group and have another member comment on it.
        - Delete the post.
            - **Confirm the post is removed from the group.**
    - As User7:
        - Attempt to open the post permalink.
            - **Confirm a not found page renders.**

- [ ] A non-author **cannot** delete a group post. (covered: e2e, integration)
    - As User2, a group moderator:
        - Open User3's post in Public Group.
            - **Confirm no delete option is offered.**
