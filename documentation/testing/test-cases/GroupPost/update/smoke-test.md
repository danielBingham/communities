## [Update GroupPost](documentation/testing/test-cases/GroupPost/update/smoke-test.md)

Cases covering GroupPost updating.  Who can edit the posts in a group?

The composition of an edit (text, images, links, drafts) is covered in
[Update Post](documentation/testing/test-cases/Post/update/).

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User2 has been created and added as a moderator of Public Group.
- [ ] User3 has been created and added as a member of Public Group.
- [ ] User7 has been created and is a non-member of Public Group.

#### Cases

- [ ] As a post author, I can edit my own group post. (covered: e2e)
    - As User3:
        - Create a post in Public Group.
        - Edit the post and change the text.  Save the edit.
            - **Confirm the post updates.**
    - As User7:
        - View the post in Public Group.
            - **Confirm the edited text is shown.**

- [ ] A non-author **cannot** edit a group post. (covered: e2e, integration)
    - As User2, a group moderator:
        - Open User3's post in Public Group.
            - **Confirm no edit option is offered.**
