## [Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/smoke-test.md)

Cases covering GroupModeration reading.  Who can see the moderation status of the posts in a group?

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
- [ ] At least one post in each group has been flagged and moderated.

#### Cases

- [ ] As a user, I can see when a post I can view has been moderated. (covered: e2e)
    - As User2, a group moderator:
        - Reject a flagged post in Public Group.
    - As User7:
        - Visit Public Group.
            - **Confirm the rejected post is no longer on the group's feed.**
        - Open the rejected post's link.
            - **Confirm it's shown as removed by a Group moderator, in place of its text.**

- [ ] As a post author, I can see the moderation status of my own post. (covered: e2e)
    - As User3:
        - Have a post in Public Group rejected by a moderator, with a reason.
        - Visit the post.
            - **Confirm the moderation status and reason are shown to you.**
        - Visit Public Group.
            - **Confirm the post is still on the group's feed for you, shown as removed, with the reason.**

#### Top level Groups

##### Public Groups

- [ ] Non-members **can** see the moderation status of posts. (covered: integration)
- [ ] Members **can** see the moderation status of posts. (covered: integration)
- [ ] Group Moderators **can** see the moderation status of posts. (covered: integration)
- [ ] Group Admins **can** see the moderation status of posts. (covered: integration)

##### Private Groups

- [ ] Non-members **cannot** see the moderation status of posts. (covered: integration)
- [ ] Members **can** see the moderation status of posts. (covered: integration)
- [ ] Group Moderators **can** see the moderation status of posts. (covered: integration)
- [ ] Group Admins **can** see the moderation status of posts. (covered: integration)

##### Hidden Groups

- [ ] Non-members **cannot** see the moderation status of posts. (covered: integration)
- [ ] Members **can** see the moderation status of posts. (covered: integration)
- [ ] Group Moderators **can** see the moderation status of posts. (covered: integration)
- [ ] Group Admins **can** see the moderation status of posts. (covered: integration)
