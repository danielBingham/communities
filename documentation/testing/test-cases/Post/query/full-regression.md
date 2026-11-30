## [Query Post](documentation/testing/test-cases/Post/query/full-regression.md)

Cases covering the post lists: the Everything, Friends and Global feeds, a
group's feed, and a user's profile.

Who can see a single post is covered in
[Read Post](documentation/testing/test-cases/Post/read/) and
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### [Manual Regression](documentation/testing/test-cases/Post/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] A Private Group, Private Group, has been created with posts in it, and
      User3 is **not** a member.
- [ ] A site admin has been created.

#### Post lists

- [ ] As a user, I can sort my feed. (covered: e2e)
    - As User1:
        - Make three posts, one after another.
    - As User2:
        - Comment on the second post twice, then on the first post once.
    - As User1:
        - Go to the Feed page.
            - **Confirm it's sorted by "Newest" unless you choose otherwise: the third post, then the second, then the first.**
        - Choose "Most Activity" from the sort menu.
            - **Confirm the second post comes first, then the first, then the third.**
        - Choose "Recent Activity" from the sort menu.
            - **Confirm the first post comes first, then the second, then the third.**
        - Choose "Newest" from the sort menu.
            - **Confirm the order is back to the third, the second, and the first.**

- [ ] As a user, the post list matches what I can read individually. (covered: integration)
    - As User1:
        - Page through the feed.
            - **Confirm every post shown can also be opened by permalink.**
            - **Confirm no post that cannot be opened by permalink appears in the feed.**

- [ ] As a user with no visible posts, the feed is empty rather than erroring. (covered: integration)
    - As a newly registered user with no friends and no posts:
        - Load the feed.
            - **Confirm the feed loads and shows only public posts.**

#### Basics

- [ ] As an unauthenticated visitor, I cannot load a feed.
    - As an unauthenticated visitor:
        - Request the post list.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, the feed of a group whose posts I can't view is not found.
    - As User3:
        - Open Private Group's feed.
            - **Confirm a not found result, whether the group is asked for by id or by its URL.**

- [ ] As a user, the post list for a group or user that doesn't exist is empty.
    - As User1:
        - Request the posts for a group URL that doesn't exist, then for a username that doesn't exist.
            - **Confirm each returns an empty list rather than an error.**

#### A user's admin page

- [ ] As a site admin, I can see all of a user's posts on their admin page.
    - As the site admin:
        - Go to Admin, click "Users", and click User1's ID.
            - **Confirm the "Posts" tab lists both User1's PUBLIC and PRIVATE feed posts.**

### [Permissions](documentation/testing/test-cases/Post/query/permissions.md)
