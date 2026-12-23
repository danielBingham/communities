## [Query UserRelationship](documentation/testing/test-cases/UserRelationship/query/full-regression.md)

Cases covering the relationship list.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/query/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created and is a friend of User2 but not of User1.
- [ ] User4 has been created and has not confirmed their email.
- [ ] A site moderator has been created.
- [ ] User5 has been created and is friends with User1.
- [ ] User6 has been created and isn't friends with User1.

The create, update and delete relationship endpoints are not yet covered by
the Integration suite.  The cases below marked as covered by it are the manual
counterparts of the `GET /user/:userId/relationship/:relationId` and
`GET /user/:userId/relationships` suites, which cover who may read a
relationship once it exists.

#### The Friends tab

- [ ] As a user, setting "Who can see your friends?" to "Just You" hides my Friends tab from everyone else. (covered: e2e)
    - As User1:
        - Go to your account's Privacy settings and set "Who can see your friends?" to "Just You".
        - Open the Friends tab on your profile.
            - **Confirm your friends are listed.**
    - As User5:
        - Open the Friends tab on User1's profile.
            - **Confirm it says "You don't have permission to view their friends."**
    - As User1:
        - Set "Who can see your friends?" to "Anyone".

- [ ] As a user, someone's Friends tab shows only their confirmed friends. (covered: e2e)
    - As User6:
        - Send User1 a friend request.
    - As User5:
        - Open the Friends tab on User1's profile.
            - **Confirm User6 isn't listed.**

#### The relationship list

- [ ] As a user, my relationship list matches what I can read individually. (covered: integration)
    - As User1:
        - Open the "Friend Requests" and friends views and page through them.
            - **Confirm every relationship shown can also be read individually.**
            - **Confirm no relationship that cannot be read individually appears in the list.**

### [Permissions](documentation/testing/test-cases/UserRelationship/query/permissions.md)
