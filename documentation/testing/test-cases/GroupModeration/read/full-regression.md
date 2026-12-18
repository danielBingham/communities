## [Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/full-regression.md)

Cases covering GroupModeration reading.  Who can see the moderation status of the posts in a group?

### [Smoke Test](documentation/testing/test-cases/GroupModeration/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group
- [ ] A Private Group, Private Group, has been created.
    - [ ] The following subgroups of Private Group have been created:
        - [ ] An Open Group named Private - Open Group
        - [ ] A Private Group named Private - Private Group
        - [ ] A Hidden Group named Private - Hidden Group
- [ ] A Hidden Group, Hidden Group, has been created.
    - [ ] The following subgroups of Hidden Group have been created:
        - [ ] An Open Group named Hidden - Open Group
        - [ ] A Private Group named Hidden - Private Group
        - [ ] A Hidden Group named Hidden - Hidden Group

- [ ] Every group and subgroup contains posts, some flagged and some already
      approved or rejected.
- [ ] Public Group's Posting Permissions have since been set to 'Requires
      Approval', and it has a post waiting for approval.

- [ ] User1 has been created and added as an admin of each group and subgroup.
- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group and subgroup.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.
- [ ] User7 has been created and is a non-member of all groups.

#### Cases

- [ ] As a group moderator, the moderation queue shows whether each post was flagged or is waiting for approval. (covered: e2e)
    - NOTE: The queue only lists what's still waiting on the group's
      moderators, and doesn't say who flagged a post: flagging doesn't ask
      for a reason.
    - As User2:
        - Open Public Group -> Moderation.
            - **Confirm the flagged and pending posts are listed, oldest first, each marked "flagged" or "pending".**
            - **Confirm the approved and rejected posts aren't listed.**

### [Permissions](documentation/testing/test-cases/GroupModeration/read/permissions.md)
