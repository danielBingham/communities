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
- [ ] User5 and User6 have been created and aren't friends with User1.
- [ ] User7 has been created and is friends with User1.
- [ ] User8 has been created, is friends with User7, and isn't friends with
      User1.
- [ ] User1 has set "Who can see your mutual friends?" to "Anyone".

The create, update and delete relationship endpoints are not yet covered by
the Integration suite.  The cases below marked as covered by it are the manual
counterparts of the `GET /user/:userId/relationship/:relationId` and
`GET /user/:userId/relationships` suites, which cover who may read a
relationship once it exists.

#### Friend requests

- [ ] As a user, the Requests page shows the friend requests I've sent and received. (covered: e2e)
    - As User1:
        - Send User5 a friend request.
    - As User6:
        - Send User1 a friend request.
    - As User1:
        - Go to Friends and open "Requests".
            - **Confirm User5 is listed with a "Cancel" button.**
            - **Confirm User6 is listed with "Accept" and "Reject" buttons.**

#### Blocking

- [ ] As a user, I can block someone from their profile, after confirming. (covered: e2e)
    - As User1:
        - Go to User5's profile and click "Block".
            - **Confirm the app asks whether you're sure you want to block User5, and explains that they won't be able to see or interact with your posts.**
        - Click "Cancel".
            - **Confirm the profile still offers "Block".**
        - Click "Block", then "Yes".
            - **Confirm the profile now offers "Unblock" instead of "Block".**
    - As User5:
        - Go to User1's profile.
            - **Confirm User1's profile isn't found.**

- [ ] As a user, blocking someone who sent me a friend request replaces the request. (covered: e2e)
    - As User6:
        - Send User1 a friend request, if one isn't already pending.
    - As User1:
        - Go to User6's profile, click "Block", then "Yes".
        - Go to Friends and open "Requests".
            - **Confirm User6's request is no longer listed.**
    - As User6:
        - Go to Friends and open "Requests".
            - **Confirm the request to User1 is no longer listed.**

- [ ] As a user, blocking a friend removes the friendship and our mutual friends. (covered: e2e)
    - As User8:
        - Go to User1's profile.
            - **Confirm it shows "1 mutual friend", and clicking it lists User7.**
    - As User1:
        - Go to User7's profile, click "Block", then "Yes".
            - **Confirm User7 is no longer in your Friends list.**
    - As User8:
        - After a few seconds, reload User1's profile.
            - **Confirm it no longer shows a mutual friend.**

- [ ] As a user, I'm not offered "Block" on a site moderator's profile. (covered: e2e)
    - As User1:
        - Go to the site moderator's profile.
            - **Confirm there's no "Block" button.**
        - Go to User2's profile.
            - **Confirm there's a "Block" button.**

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
