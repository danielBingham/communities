## [Create GroupModeration](documentation/testing/test-cases/GroupModeration/create/smoke-test.md)

Cases covering GroupModeration creation.  Who can flag the posts in a group for group moderators?

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created.

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created, added as a member of each group, and has made
      posts in each.
- [ ] User7 has been created and is a non-member of all groups.

#### Cases

- [ ] As a user, I can flag a post for the group's moderators. (covered: e2e)
    - As User7:
        - Visit Public Group and choose "Flag for Group Moderators" from the
          menu on one of User3's posts.
            - **Confirm you're asked to confirm the flag.**
        - Confirm it.
            - **Confirm the post is marked "flagged", and its menu says "Flagged" instead of offering the flag.**
    - As User2, a group moderator:
        - Open Public Group -> Moderation.
            - **Confirm the flagged post is listed, marked "flagged".**

- [ ] As a user, I cannot flag a post I cannot see. (covered: e2e, integration)
    - As User7:
        - Visit Private Group.
            - **Confirm the group's posts are not visible and no flag control is offered.**

#### Top level Groups

##### Public Groups

- [ ] Non-members **can** flag posts. (covered: integration)
- [ ] Members **can** flag posts. (covered: integration)
- [ ] Group Moderators **can** flag posts. (covered: integration)
- [ ] Group Admins **can** flag posts. (covered: integration)

##### Private Groups

- [ ] Non-members **cannot** flag posts. (covered: integration)
- [ ] Members **can** flag posts. (covered: integration)
- [ ] Group Moderators **can** flag posts. (covered: integration)
- [ ] Group Admins **can** flag posts. (covered: integration)

##### Hidden Groups

- [ ] Non-members **cannot** flag posts. (covered: integration)
- [ ] Members **can** flag posts. (covered: integration)
- [ ] Group Moderators **can** flag posts. (covered: integration)
- [ ] Group Admins **can** flag posts. (covered: integration)
