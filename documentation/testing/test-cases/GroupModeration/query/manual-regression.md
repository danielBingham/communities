## [Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/manual-regression.md)

Cases covering a group's moderation queue: the posts and comments that have
been flagged to the group's moderators, and the posts waiting for approval.

The moderation status of a single post is covered in
[Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/).

### [Smoke Test](documentation/testing/test-cases/GroupModeration/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 has been created and is an admin of Public Group.
- [ ] User2 and User3 have been created and are members of Public Group, and
      User3 has posted in it and commented on User2's post.
- [ ] A site moderator has been created.
- [ ] More than one page of items (more than 20) has been flagged to Public
      Group's moderators.

#### Cases

- [ ] As a group moderator, flagged comments are in the queue too.
    - As User2:
        - Flag User3's comment to the group's moderators.
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm User3's comment is listed, with the post it's on.**

- [ ] As a group moderator, the queue only lists what still needs a decision.
    - As User1:
        - Approve one flagged post and reject another.
        - Refresh the moderation queue.
            - **Confirm neither is listed any more.**

- [ ] As a group moderator, the queue leaves out what site moderators already removed.
    - As User2:
        - Flag User3's post to the group's moderators, then flag it to the site moderators.
    - As the site moderator:
        - Reject the flag on User3's post.
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm User3's post isn't listed.**

- [ ] As a group moderator, I can page through a long queue.
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm it shows the first 20 requests, with paging controls.**
        - Go to the next page.
            - **Confirm the rest are listed, none repeated.**
