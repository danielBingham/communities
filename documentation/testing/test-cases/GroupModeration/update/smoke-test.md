## [Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/smoke-test.md)

Cases covering GroupModeration updating.  Who can moderate the posts in a group?

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created.
- [ ] A Hidden Group, Hidden Group, has been created.

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created, added as a member of each group, and has made
      posts in each.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] At least one post in each group has been flagged.

#### Cases

- [ ] As a group moderator, I can approve and reject flagged posts. (covered: e2e)
    - As User7:
        - Flag a post in Public Group.
    - As User2, a group moderator:
        - Open Public Group -> Moderation and reject the flagged post.
            - **Confirm the post is removed from the group.**
        - Flag and then approve a second post.
            - **Confirm the post remains visible in the group.**

- [ ] As a plain member, I cannot moderate posts. (covered: e2e)
    - As User3:
        - Visit Public Group.
            - **Confirm no Moderation section is offered.**
        - Open another member's flagged post.
            - **Confirm it's marked "flagged", but no approve or reject controls are offered.**

#### Top level Groups

##### Public Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Private Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Hidden Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)
