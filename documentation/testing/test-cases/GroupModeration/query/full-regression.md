## [Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/full-regression.md)

Cases covering a group's moderation queue: the posts and comments that have
been flagged to the group's moderators, and the posts waiting for approval.

The moderation status of a single post is covered in
[Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/).

### [Smoke Test](documentation/testing/test-cases/GroupModeration/query/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] A Private Group, Private Group, has been created, and has posts flagged
      to its moderators.
- [ ] User1 has been created and is an admin of Public Group and Private Group.
- [ ] User2 has been created and is a member of Public Group and Private Group.
- [ ] User3 has been created and is a member of Public Group, but **not** of
      Private Group. User3 has posted in Public Group and commented on User2's
      post.
- [ ] A site moderator has been created.
- [ ] More than one page of items (more than 20) has been flagged to Public
      Group's moderators.

#### Cases

- [ ] As a group moderator, flagged comments are in the queue too. (covered: e2e)
    - As User2:
        - Flag User3's comment to the group's moderators.
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm User3's comment is listed, with a link to the post it's on.**
        - Follow the link.
            - **Confirm it opens the post, with User3's comment.**

- [ ] As a group moderator, the queue only lists what still needs a decision. (covered: e2e)
    - As User1:
        - Approve one flagged post and reject another.
        - Refresh the moderation queue.
            - **Confirm neither is listed any more.**

- [ ] As a group moderator, the queue leaves out what site moderators already removed. (covered: e2e, integration)
    - As User2:
        - Flag User3's post to the group's moderators, then flag it to the site moderators.
    - As the site moderator:
        - Choose "Moderate for Site" from the post's menu, and reject it.
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm User3's post isn't listed.**

- [ ] As a group moderator, I can page through a long queue. (covered: e2e, integration)
    - As User1:
        - Open Public Group's moderation queue.
            - **Confirm it shows the first 20 requests, with paging controls.**
        - Go to the next page.
            - **Confirm the rest are listed, none repeated.**

- [ ] As an unauthenticated visitor, I cannot list a group's moderation queue. (covered: integration)
    - As an unauthenticated visitor:
        - Request Private Group's moderations.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a member who isn't a moderator, I cannot list my group's moderation queue. (covered: integration)
    - As User2:
        - Request Private Group's moderations.
            - **Confirm the request is refused as not authorized.**

- [ ] As a user who can't see a group's posts, its moderation queue is not found. (covered: integration)
    - As User3:
        - Request Private Group's moderations.
            - **Confirm a not found result.**

- [ ] As a group moderator, I can filter the queue by status. (covered: integration)
    - As User1:
        - Request Private Group's moderations with status "approved".
            - **Confirm only approved moderations are returned.**

### [Permissions](documentation/testing/test-cases/GroupModeration/query/permissions.md)
