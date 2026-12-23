## [Read GroupPost](documentation/testing/test-cases/GroupPost/read/smoke-test.md)

Cases covering GroupPost reading.  Who can view the posts in a group?

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created.
- [ ] A Hidden Group, Hidden Group, has been created.

- [ ] Each group contains posts.
- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] User9 has been created and has been banned from Public Group.

#### Cases

- [ ] As a non-member, I can read the posts of a Public Group only. (covered: e2e)
    - As User7:
        - Visit Public Group.
            - **Confirm the group's posts are visible.**
        - Visit Private Group.
            - **Confirm the group's posts are *not* visible.**
        - Visit Hidden Group.
            - **Confirm the group is not visible at all.**

- [ ] As a member, I can read the posts of every group I belong to. (covered: e2e)
    - As User3:
        - Visit Public Group, Private Group and Hidden Group in turn.
            - **Confirm the posts are visible in each.**
        - Open a post permalink from Private Group.
            - **Confirm the post view loads.**

- [ ] A banned member **cannot** view the posts of the group they were banned from. (covered: integration)
