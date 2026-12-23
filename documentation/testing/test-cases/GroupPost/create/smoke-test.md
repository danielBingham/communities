## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/smoke-test.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 has been created and added as an admin of Public Group.
- [ ] User2 has been created and added as a moderator of Public Group.
- [ ] User3 has been created and added as a member of Public Group.
- [ ] User7 has been created and is a non-member of Public Group.
- [ ] User9 has been created and has been banned from Public Group.
- [ ] Public Group's Posting Permissions can be switched between 'Anyone',
      'Members', 'Requires Approval' and 'Restricted' during testing.

#### Cases

- [ ] As a member, I can post into a group and the post appears to other members. (covered: e2e)
    - As User3:
        - Visit Public Group and create a post.
            - **Confirm the post is created and appears in the group.**
    - As User7, a non-member:
        - Visit Public Group.
            - **Confirm User3's post is visible.**

- [ ] As a group admin, Posting Permissions control who may post. (covered: e2e)
    - As User1:
        - Set Public Group's Posting Permissions to 'Members'.
    - As User7, a non-member:
        - Attempt to post into Public Group.
            - **Confirm posting is not offered and the request is refused.**
    - As User1:
        - Set Posting Permissions to 'Restricted'.
    - As User3, a plain member:
        - Attempt to post into Public Group.
            - **Confirm posting is not offered and the request is refused.**
    - As User2, a group moderator:
        - Post into Public Group.
            - **Confirm the post is created.**

- [ ] As a member of a group set to 'Requires Approval', my post is held pending. (covered: e2e)
    - As User1:
        - Set Public Group's Posting Permissions to 'Requires Approval'.
    - As User3:
        - Post into Public Group.
            - **Confirm the post is held pending approval rather than published.**
    - As User2:
        - Open the group's pending posts and approve it.
            - **Confirm the post is published.**

- [ ] A banned member **cannot** post into the group. (covered: integration)
