## [Query Group](documentation/testing/test-cases/Group/query/manual-regression.md)

Cases covering group querying: the Find Group list and the search control.

### [Smoke Test](documentation/testing/test-cases/Group/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group

- [ ] User3 has been created and added as a member of Public Group and each of
      its subgroups.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] A Private Group, Invite Group, has been created, and User7 has been
      invited to it and hasn't answered.
- [ ] A Private Group, Request Group, has been created, and User7 has asked
      to join it.
- [ ] Three Public Groups have been created: Big Group, with the most
      members; Busy Group, with the most posts; and Quiet Group, created last,
      with the most recent post.

#### Cases

- [ ] As a user, I can filter the Find Group list using the Search control.
    - As User3:
        - Go to the Find Group page.
        - Enter part of a group's name in the Search control.
            - **Confirm the list filters down to matching groups.**
        - Clear the Search control.
            - **Confirm the full list returns.**
        - Enter a string that matches no group.
            - **Confirm an empty state is shown rather than an error.**

- [ ] As a user, the Find Group list includes subgroups I can see.
    - As User7:
        - Go to the Find Group page.
            - **Confirm Public - Public Group and Public - Private Group are listed.**
            - **Confirm Public - Hidden Group is *not* listed.**

- [ ] As a user, Your Groups lists my groups, and those I've been invited to or asked to join.
    - As User7:
        - Go to Groups and open "Your Groups".
            - **Confirm Invite Group is listed, with "Accept" and "Reject".**
            - **Confirm Request Group is listed, with "Cancel".**
    - As User3:
        - Open "Your Groups".
            - **Confirm Public Group and each of its subgroups are listed.**

- [ ] As a user, I can sort groups by members, activity and age.
    - As User7:
        - Go to Groups and open "Find Groups".
            - **Confirm the groups are sorted by "Recent Activity" unless you choose otherwise, with Quiet Group before Big Group and Busy Group.**
        - Choose "Most Members".
            - **Confirm Big Group comes before Busy Group and Quiet Group.**
        - Choose "Most Activity".
            - **Confirm Busy Group comes before Big Group and Quiet Group.**
        - Choose "Newest".
            - **Confirm Quiet Group comes before Big Group and Busy Group.**

- [ ] As a user, a group's member and post counts stay right as members join and leave and posts come and go.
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
