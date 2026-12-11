## [Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/smoke-test.md)

Cases covering a group's moderation queue: the posts and comments that have
been flagged to the group's moderators, and the posts waiting for approval.

The moderation status of a single post is covered in
[Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/).

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 has been created and is an admin of Public Group.
- [ ] User2 has been created and is a moderator of Public Group.
- [ ] User3 and User4 have been created and are members of Public Group.
- [ ] User3 has posted in Public Group, and Public Group's Posting
      Permissions have since been set to 'Requires Approval'.

#### Cases

- [ ] As a group moderator, I can see what's waiting for moderation in my group. (covered: e2e)
    - As User4:
        - Flag User3's post to the group's moderators.
        - Post in Public Group.
    - As User2:
        - Open Public Group and choose "Moderation" from its menu.
            - **Confirm the flagged post and User4's pending post are both listed, oldest first.**
            - **Confirm the header counts the requests for moderation.**

- [ ] As a member, I can't open my group's moderation queue. (covered: e2e)
    - As User3:
        - Open Public Group's menu.
            - **Confirm there's no "Moderation" item.**
