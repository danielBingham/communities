## [Query Group](documentation/testing/test-cases/Group/query/full-regression.md)

Cases covering group querying: the Find Group list and the search control.

### [Smoke Test](documentation/testing/test-cases/Group/query/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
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
- [ ] A Private Group, Invite Group, has been created, and User7 has been
      invited to it and hasn't answered.
- [ ] A Private Group, Request Group, has been created, and User7 has asked
      to join it.
- [ ] Three Public Groups have been created: Big Group, with the most
      members; Busy Group, with the most posts; and Quiet Group, created last,
      with the most recent post.

#### Group Lists

- [ ] As a user, I can filter the Find Group list using the Search control. (covered: e2e)
    - As User3:
        - Go to the Find Group page.
        - Enter part of a group's name in the Search control.
            - **Confirm the list filters down to matching groups.**
        - Clear the Search control.
            - **Confirm the full list returns.**
        - Enter a string that matches no group.
            - **Confirm an empty state is shown rather than an error.**

- [ ] As a user, the Find Group list includes subgroups I can see. (covered: e2e)
    - As User7:
        - Go to the Find Group page.
            - **Confirm Public - Public Group and Public - Private Group are listed.**
            - **Confirm Public - Hidden Group is *not* listed.**

- [ ] As a user, Your Groups lists my groups, and those I've been invited to or asked to join. (covered: e2e)
    - As User7:
        - Go to Groups and open "Your Groups".
            - **Confirm Invite Group and Request Group are listed.**
        - Open Invite Group from the list.
            - **Confirm it offers "Accept" and "Reject".**
        - Open Request Group from the list.
            - **Confirm it offers "Cancel".**
    - As User3:
        - Open "Your Groups".
            - **Confirm Public Group and each of its subgroups are listed.**

- [ ] As a user, I can sort groups by members, activity and age. (covered: e2e)
    - As User7:
        - Go to Groups and open "Find Groups".
            - **Confirm the groups are sorted by "Recent Activity" unless you choose otherwise, with Quiet Group before Big Group and Busy Group.**
        - Choose "Most Members".
            - **Confirm Big Group comes before Busy Group and Quiet Group.**
        - Choose "Most Activity".
            - **Confirm Busy Group comes before Big Group and Quiet Group.**
        - Choose "Newest".
            - **Confirm Quiet Group comes before Big Group and Busy Group.**

- [ ] As a user, a group's member and post counts stay right as members join and leave and posts come and go. (covered: e2e)
    - As User7:
        - Find Big Group and note its member and post counts.
        - Join Big Group.
            - **Confirm its member count went up by one.**
        - Post in Big Group.
            - **Confirm its post count went up by one.**
        - Delete the post.
            - **Confirm its post count went back down by one.**
        - Leave Big Group.
            - **Confirm its member count went back down by one.**

#### Cases

- [ ] As a user, the group list is self-consistent and de-duplicated across pages. (covered: integration)
    - As User3:
        - Go to the Find Group page and page through the whole list.
            - **Confirm no group appears twice across the pages.**

- [ ] As a user, the group list matches what I can read individually. (covered: integration)
    - As User1:
        - Go to the Find Group page and open each group in turn.
            - **Confirm every group shown in the list can also be opened directly.**
            - **Confirm no group that cannot be opened directly appears in the list.**

The list is checked against the individually readable group for every role and
group type below.  The expected visibility for each role is defined in
[Read Group](documentation/testing/test-cases/Group/read/permissions.md); this case
confirms the list agrees with it.

#### Top level Groups

- [ ] The Find Group list matches the readable group for a Group Admin, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for a Group Moderator, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for a Member, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for an Invited/Requested member, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for a Non-member, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for a Site moderator, in Public, Private and Hidden groups. (covered: integration)
- [ ] The Find Group list matches the readable group for a Banned member, in Public, Private and Hidden groups. (covered: integration)

#### Subgroups

- [ ] The Find Group list matches the readable subgroup for a Group Admin, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Group Moderator, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Member, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Parent Group Admin, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Parent Group Moderator, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Parent Group Member, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for an Invited/Requested member, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for an Invited/Requested member who is a Parent Group Member, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Non-member, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Site moderator, for every subgroup type. (covered: integration)
- [ ] The Find Group list matches the readable subgroup for a Banned member, for every subgroup type. (covered: integration)

### [Permissions](documentation/testing/test-cases/Group/query/permissions.md)
