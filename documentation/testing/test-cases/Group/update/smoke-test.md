## [Update Group](documentation/testing/test-cases/Group/update/smoke-test.md)

Cases covering group updates.

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as admin,
      User2 as moderator and User3 as member.
- [ ] User7 has been created and is a non-member of Public Group.
- [ ] Sample images are available to upload as group images.

#### Cases

- [ ] As a group admin, I can update a group's profile. (covered: e2e)
    - As User1:
        - Go to Public Group -> Settings.
        - Upload a new profile image and crop it.
            - **Confirm the image updates.**
        - Change the description.
            - **Confirm the description updates.**
        - Change the Posting Permissions.
            - **Confirm the Posting Permissions update.**
        - Reload the group page.
            - **Confirm all three changes persisted.**

- [ ] A group moderator **cannot** update the group. (covered: integration)
- [ ] A plain member **cannot** update the group. (covered: integration)
- [ ] A non-member **cannot** update the group. (covered: integration)
