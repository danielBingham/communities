## [Update GroupPost](documentation/testing/test-cases/GroupPost/update/manual-regression.md)

Cases covering GroupPost updating.  Who can edit the posts in a group?

The composition of an edit (text, images, links, drafts) is covered in
[Update Post](documentation/testing/test-cases/Post/update/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User3 as a member.

#### Cases

- [ ] As a post author, editing a group post does not change which group it belongs to.
    - As User3:
        - Create a post in Public Group and edit it.
            - **Confirm the post remains attributed to Public Group.**
            - **Confirm no control is offered to move it to another group.**
