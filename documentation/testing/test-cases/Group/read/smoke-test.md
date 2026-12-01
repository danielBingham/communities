## [Read Group](documentation/testing/test-cases/Group/read/smoke-test.md)

Cases covering reading groups: who can see that a group exists and read its
description, and who can view its content.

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

- [ ] As a non-member, I can find and read a Public Group but a Hidden Group is invisible to me. (covered: e2e)
    - As User7:
        - Visit Public Group.
            - **Confirm the group page loads with its description.**
            - **Confirm the group's posts are visible.**
        - Visit Hidden Group.
            - **Confirm the group is not visible and a not found page renders.**

- [ ] As a non-member, I can read a Private Group's description but not its content. (covered: e2e)
    - As User7:
        - Visit Private Group.
            - **Confirm the group page loads with its description.**
            - **Confirm the group's posts are *not* visible.**

- [ ] As a member, I can read the content of every group I belong to. (covered: e2e)
    - As User3:
        - Visit Public Group, Private Group and Hidden Group in turn.
            - **Confirm each group page loads with its description.**
            - **Confirm each group's posts are visible.**

- [ ] As a banned member, a group I have been banned from is invisible to me. (covered: e2e)
    - As User9:
        - Visit Public Group.
            - **Confirm the group is not visible and a not found page renders.**
