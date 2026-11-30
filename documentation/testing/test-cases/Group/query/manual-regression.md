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
