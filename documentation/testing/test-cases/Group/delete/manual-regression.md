## [Delete Group](documentation/testing/test-cases/Group/delete/manual-regression.md)

Cases covering group deletion.

### [Smoke Test](documentation/testing/test-cases/Group/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Group has been created with User1 as admin.
- [ ] The Group contains posts made by User1, and User1's feed shows them.

#### Cases

- [ ] As a group admin, deleting a group asks me to confirm first.
    - As User1:
        - Go to Group -> Settings -> Delete Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm the group still exists.**

- [ ] As a group admin, deleting a group removes it from my Groups list and my feed.
    - As User1:
        - Note a post from the Group in your feed.
        - Delete the Group.
            - **Confirm the group no longer appears in your Groups list.**
            - **Confirm the group's posts no longer appear in your feed.**
