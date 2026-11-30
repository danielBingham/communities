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

- [ ] As a user, I can see when a post I can view has been moderated.
    - As User2, a group moderator:
        - Reject a flagged post in Public Group.
    - As User7:
        - Visit Public Group.
            - **Confirm the rejected post is shown as removed by moderators rather than silently missing.**

- [ ] As a post author, I can see the moderation status of my own post.
    - As User3:
        - Have a post in Public Group rejected by a moderator.
        - Visit the post.
            - **Confirm the moderation status and reason are shown to you.**

#### Top level Groups

##### Public Groups

- [ ] Non-members **can** see the moderation status of posts.
- [ ] Members **can** see the moderation status of posts.
- [ ] Group Moderators **can** see the moderation status of posts.
- [ ] Group Admins **can** see the moderation status of posts.

##### Private Groups

- [ ] Non-members **cannot** see the moderation status of posts.
- [ ] Members **can** see the moderation status of posts.
- [ ] Group Moderators **can** see the moderation status of posts.
- [ ] Group Admins **can** see the moderation status of posts.

##### Hidden Groups

- [ ] Non-members **cannot** see the moderation status of posts.
- [ ] Members **can** see the moderation status of posts.
- [ ] Group Moderators **can** see the moderation status of posts.
- [ ] Group Admins **can** see the moderation status of posts.
