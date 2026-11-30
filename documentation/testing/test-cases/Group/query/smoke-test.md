## [Query Group](documentation/testing/test-cases/Group/query/smoke-test.md)

Cases covering group querying: the Find Group list and the search control.

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created.
- [ ] A Hidden Group, Hidden Group, has been created.

- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.

#### Cases

- [ ] As a user, the Find Group list only includes groups I am allowed to see. (covered: e2e)
    - As User7, a non-member of all groups:
        - Go to the Find Group page.
            - **Confirm Public Group and Private Group are listed.**
            - **Confirm Hidden Group is *not* listed.**
    - As User3, a member of all groups:
        - Go to the Find Group page.
            - **Confirm Public Group, Private Group and Hidden Group are all listed.**
