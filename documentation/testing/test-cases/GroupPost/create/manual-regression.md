## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/manual-regression.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A group set to Posting Permissions 'Members' has been created, with
      User3 as a member and User7 as a non-member.
- [ ] A group set to Posting Permissions 'Requires Approval' has been created,
      with User3 as a member.

#### Cases

- [ ] As a user, the group post form reflects my posting permission.
    - As User7, a non-member of a group set to 'Members':
        - Visit the group.
            - **Confirm the "Create post" form is not shown.**
    - As User3, a member of the same group:
        - Visit the group.
            - **Confirm the "Create post" form is shown.**

- [ ] As a member of a group set to 'Requires Approval', I am told my post is pending.
    - As User3:
        - Post into a group set to 'Requires Approval'.
            - **Confirm a message explains the post is awaiting approval.**
            - **Confirm the post is visible to you but marked pending.**
