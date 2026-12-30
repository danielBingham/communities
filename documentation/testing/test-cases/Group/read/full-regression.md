## [Read Group](documentation/testing/test-cases/Group/read/full-regression.md)

Cases covering reading groups: who can see that a group exists and read its
description, and who can view its content.

### [Smoke Test](documentation/testing/test-cases/Group/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with a profile image, a
      title, a short description, an About text and rules.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group
- [ ] A Private Group, Private Group, has been created.
    - [ ] The following subgroups of Private Group have been created:
        - [ ] An Open Group named Private - Open Group
        - [ ] A Private Group named Private - Private Group
        - [ ] A Hidden Group named Private - Hidden Group
- [ ] A Hidden Group, Hidden Group, has been created.
    - [ ] The following subgroups of Hidden Group have been created:
        - [ ] An Open Group named Hidden - Open Group
        - [ ] A Private Group named Hidden - Private Group
        - [ ] A Hidden Group named Hidden - Hidden Group

- [ ] Every group and subgroup contains posts.

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.

- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User5 has been created an added as a moderator only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.

- [ ] User7 has been created and is a non-member of all groups.
- [ ] User8 has been created, has a pending invitation to each group, and has not accepted.
- [ ] User9 has been created and has been banned from each group.
- [ ] A site moderator has been created.
- [ ] The `feat-408-flag-profiles-and-groups` feature is enabled.

#### Cases

- [ ] As a user, a group page renders its profile image, title and description. (covered: e2e)
    - As User3:
        - Visit Public Group.
            - **Confirm the group image, title, short description and About text all render.**
            - **Confirm the rules render where they are set.**

- [ ] As a user, a group's subgroup list only shows the subgroups I can see. (covered: e2e)
    - As User7:
        - Visit Public Group and open the Subgroups tab.
            - **Confirm Public - Public Group and Public - Private Group are listed.**
            - **Confirm Public - Hidden Group is *not* listed.**
    - As User3:
        - Visit Public Group and open the Subgroups tab.
            - **Confirm all three subgroups are listed.**

- [ ] As a member, the group's "More" menu offers its actions. (covered: e2e)
    - As User3:
        - Visit Public Group and open "More".
            - **Confirm it offers "About", "Flag for Site Moderators", "Copy Link" and "Leave".**
        - Click "Copy Link".
            - **Confirm the group's address is copied.**
    - As User7:
        - Visit Public Group and open "More".
            - **Confirm it offers "About", "Flag for Site Moderators" and "Copy Link", and not "Leave".**

- [ ] As a group admin, the group's "More" menu opens "Moderation" and "Settings" from any of the group's pages. (covered: e2e)
    - As User1:
        - Visit Public Group's Members page, open "More" and click "Moderation".
            - **Confirm Public Group's moderation queue opens.**
        - Visit Public Group's Administrators page, open "More" and click "Settings".
            - **Confirm Public Group's settings open.**

#### Basics

- [ ] As an unauthenticated visitor, I cannot read a group. (covered: integration)
    - As unauthenticated user:
        - Attempt to visit Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, a group that doesn't exist is not found. (covered: integration)
    - As User3:
        - Visit a group URL for a group id that does not exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Group/read/permissions.md)
