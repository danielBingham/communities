## [Create UserRelationship](documentation/testing/test-cases/UserRelationship/create/manual-regression.md)

Cases covering sending friend requests and blocking users.

### [Smoke Test](documentation/testing/test-cases/UserRelationship/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User1 and User2 are not friends.
- [ ] Two browser sessions are available, one logged in as each user.

#### Cases

- [ ] As two users, we can simultaneously add each other and the request is auto-approved. (partially covered: e2e)
    - NOTE: The end-to-end test has both profiles open before either user
      adds the other, but sends one request after the other. When both reach
      the server at the same moment this can fail: see
      `documentation/issues/UserRelationship/bug/friend-requests-sent-at-the-same-moment-arent-confirmed.md`.
    - As User1 and User2 together:
        - With two browser windows open, one as User1 and one as User2, send
          each other simultaneous friend requests.
            - **Confirm relationship confirmed.**
