## [Read UserRelationship](documentation/testing/test-cases/UserRelationship/read/full-regression.md)

Cases covering who can read a relationship.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/read/smoke-test.md)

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

#### The relationship response

- [ ] As a participant, I can read my relationship regardless of path order. (covered: integration)
    - As User1:
        - Send User2 a friend request, then view the relationship.
            - **Confirm the relationship is returned.**
            - **Confirm the direction of the request is reported correctly.**
            - **Confirm the relationship is the same whichever participant is named first in the path.**
    - As User2:
        - View the same relationship.
            - **Confirm the same relationship entity is returned.**
            - **Confirm both participants are included in the returned users.**
            - **Confirm no password is included for either participant.**

- [ ] As an unauthenticated visitor, I cannot read a relationship. (covered: integration)
    - As unauthenticated user:
        - Attempt to read a relationship that does not exist.
            - **Confirm the request is refused.**
        - Attempt to read a relationship that does exist.
            - **Confirm the request is refused.**

- [ ] As a user, a relationship that does not exist is not found. (covered: integration)
    - As User1:
        - Attempt to read a relationship between two real users who have none.
            - **Confirm a not found result.**
        - Attempt to read a relationship where neither id belongs to a user.
            - **Confirm a not found result.**
        - Attempt to read a relationship where only the relation id belongs to no user.
            - **Confirm a not found result.**
        - Attempt to read a relationship where only the user id belongs to no user.
            - **Confirm a not found result.**
        - Attempt to read a relationship between yourself and yourself.
            - **Confirm a not found result.**
        - Delete a relationship and then attempt to read it.
            - **Confirm a not found result.**
        - Attempt to read a relationship using a malformed (non-UUID) id.
            - **Confirm a not found result.**

#### Existence information leaks

- [ ] As a third party, I cannot tell whether a relationship exists. (covered: integration)
    - As User3:
        - Attempt to read a relationship between User1 and User2 that does not exist.
        - Attempt to read a relationship between User1 and User2 that does exist.
            - **Confirm both attempts give the same not found result.**
        - Repeat for a pending, a confirmed and a blocked relationship.
            - **Confirm all give the same not found result.**
        - Attempt to read a relationship naming users who do not exist.
            - **Confirm the result does not reveal whether the named users exist.**

- [ ] As a blocked user, I am not told that I have been blocked. (covered: integration)
    - As User2 (blocked by User1):
        - Attempt to read the relationship with User1.
            - **Confirm the result does not reveal the block.**

### [Permissions](documentation/testing/test-cases/UserRelationship/read/permissions.md)
