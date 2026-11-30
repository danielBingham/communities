## [Create PostReaction](documentation/testing/test-cases/PostReaction/create/full-regression.md)

Cases covering reacting to Posts.

### [Manual Regression](documentation/testing/test-cases/PostReaction/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created, has made a PUBLIC feed post, and User1 has
      liked it.

The post reaction endpoints are not yet covered by the Integration suite, so
these cases are run by hand.

#### Cases

- [ ] As a user, I can't react to the same post twice.
    - As User1:
        - Request to react to User2's post again, with a like and then with a dislike.
            - **Confirm each request is refused, saying you can only react to a post once.**
            - **Confirm User2's post still has one like from User1.**

### [Permissions](documentation/testing/test-cases/PostReaction/create/permissions.md)
