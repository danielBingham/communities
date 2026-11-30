## [Read GroupPost](documentation/testing/test-cases/GroupPost/read/manual-regression.md)

Cases covering GroupPost reading.  Who can view the posts in a group?

### [Smoke Test](documentation/testing/test-cases/GroupPost/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have
      been created, each containing posts.
- [ ] User3 has been created and added as a member of both groups.
- [ ] User7 has been created and is a non-member of both groups.
- [ ] User5 and User6 have been created; User5 is a member of Public Group and
      User6 is a member of Private Group.
- [ ] A post User3 made in Public Group was flagged and rejected by the
      group's moderators, with a reason.
- [ ] A post User3 made in Private Group was removed by site moderators.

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

#### Removed posts

- [ ] As a member, a group post the group's moderators rejected is hidden from me, even by its link.
    - As User5:
        - Open the rejected post's link.
            - **Confirm the post's content isn't shown, only that it was removed by a Group moderator.**
    - As User3:
        - Open the rejected post's link.
            - **Confirm it shows "Post removed by a Group moderator", with the reason.**

- [ ] As a member, a group post site moderators removed isn't found by its link, except by its author.
    - As User6:
        - Open the removed post's link.
            - **Confirm the app says the post doesn't seem to exist.**
    - As User3:
        - Open the removed post's link.
            - **Confirm it shows "Post removed by a Site moderator".**
