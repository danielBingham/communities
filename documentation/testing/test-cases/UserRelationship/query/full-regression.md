## [Query UserRelationship](documentation/testing/test-cases/UserRelationship/query/full-regression.md)

Cases covering the relationship list.

### [Manual Regression](documentation/testing/test-cases/UserRelationship/query/manual-regression.md)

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

#### The relationship list

- [ ] As a user, my relationship list matches what I can read individually. (covered: integration)
    - As User1:
        - Open the "Friend Requests" and friends views and page through them.
            - **Confirm every relationship shown can also be read individually.**
            - **Confirm no relationship that cannot be read individually appears in the list.**

### [Permissions](documentation/testing/test-cases/UserRelationship/query/permissions.md)
