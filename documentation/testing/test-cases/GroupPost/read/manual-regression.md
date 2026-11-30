## [Read GroupPost](documentation/testing/test-cases/GroupPost/read/manual-regression.md)

Cases covering GroupPost reading.  Who can view the posts in a group?

### [Smoke Test](documentation/testing/test-cases/GroupPost/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created, each containing posts.
- [ ] User3 has been created and added as a member of both groups.
- [ ] User7 has been created and is a non-member of both groups.

#### Cases

- [ ] As a user, a group post I cannot see is not reachable by permalink.
    - As User3:
        - Copy the permalink of a post in Private Group.
    - As User7:
        - Open the permalink.
            - **Confirm a not found page renders.**

- [ ] As a member, group posts appear in my feed.
    - As User3:
        - Note a recent post in Public Group.
        - Go to your feed.
            - **Confirm the group post appears, attributed to the group.**
        - Leave the group and reload your feed.
            - **Confirm the group's posts no longer appear.**
