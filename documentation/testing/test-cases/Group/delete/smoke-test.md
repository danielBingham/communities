## [Delete Group](documentation/testing/test-cases/Group/delete/smoke-test.md)

Cases covering group deletion.

### Smoke Test

#### Pre-requisites

- [ ] A Group has been created with User1 as admin, User2 as moderator,
      User3 as member, and User4 as non-member.

#### Cases

- [ ] As a group admin, I can delete a group and all of its content goes with it. (covered: e2e)
    - As User1:
        - Create a post in the Group and have User3 comment on and react to it.
        - Go to Group -> Settings -> Delete Group and confirm the deletion.
            - **Confirm the group is deleted.**
        - Attempt to visit the group.
            - **Confirm a not found page renders.**
    - As User3:
        - Attempt to visit the group and the post permalink.
            - **Confirm both are gone.**

- [ ] A group moderator **cannot** delete the group. (covered: integration)
- [ ] A plain member **cannot** delete the group. (covered: integration)
- [ ] A non-member **cannot** delete the group. (covered: integration)
