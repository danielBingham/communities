## [Read Group](documentation/testing/test-cases/Group/read/manual-regression.md)

Cases covering reading groups: who can see that a group exists and read its
description, and who can view its content.

### [Smoke Test](documentation/testing/test-cases/Group/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with a profile image, a
      title, a short description, an About text and rules.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group

- [ ] User3 has been created and added as a member of Public Group and each of
      its subgroups.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.

#### Cases

- [ ] As a user, a group page renders its profile image, title and description.
    - As User3:
        - Visit Public Group.
            - **Confirm the group image, title, short description and About text all render.**
            - **Confirm the rules render where they are set.**

- [ ] As a user, a group's subgroup list only shows the subgroups I can see.
    - As User7:
        - Visit Public Group and open the Subgroups tab.
            - **Confirm Public - Public Group and Public - Private Group are listed.**
            - **Confirm Public - Hidden Group is *not* listed.**
    - As User3:
        - Visit Public Group and open the Subgroups tab.
            - **Confirm all three subgroups are listed.**

- [ ] As a member, the group's "More" menu offers its actions.
    - As User3:
        - Visit Public Group and open "More".
            - **Confirm it offers "About", "Flag for Site Moderators", "Copy Link" and "Leave".**
        - Click "Copy Link".
            - **Confirm the group's address is copied.**
    - As User7:
        - Visit Public Group and open "More".
            - **Confirm it offers "About", "Flag for Site Moderators" and "Copy Link", and not "Leave".**
