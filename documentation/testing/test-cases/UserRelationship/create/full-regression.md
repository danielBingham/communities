## [Create UserRelationship](documentation/testing/test-cases/UserRelationship/create/full-regression.md)

Cases covering sending friend requests and blocking users.

### [Manual Regression](documentation/testing/test-cases/UserRelationship/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created and is a friend of User2 but not of User1.
- [ ] User4 has been created and has not confirmed their email.
- [ ] A site moderator has been created.

The create, update and delete relationship endpoints are not yet covered by
the Integration suite.  The cases below are the manual counterparts of the
`GET /user/:userId/relationship/:relationId` and
`GET /user/:userId/relationships` suites, which cover who may read a
relationship once it exists.

#### Replacing a friendship with a block

- [ ] As a user, blocking a friend replaces the friendship. (covered: integration)
    - As User1:
        - Become friends with User2, then block User2.
        - View the relationship with User2.
            - **Confirm a 'blocked' relationship is shown rather than the old friendship.**
    - As User2:
        - Attempt to view the relationship with User1.
            - **Confirm the relationship is hidden.**

### [Permissions](documentation/testing/test-cases/UserRelationship/create/permissions.md)
