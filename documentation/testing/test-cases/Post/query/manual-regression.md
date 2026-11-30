## [Query Post](documentation/testing/test-cases/Post/query/manual-regression.md)

Cases covering the post lists: the Everything, Friends and Global feeds, a
group's feed, and a user's profile.

Who can see a single post is covered in
[Read Post](documentation/testing/test-cases/Post/read/) and
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### [Smoke Test](documentation/testing/test-cases/Post/query/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created, has made a PUBLIC feed post, and has blocked User1.
- [ ] A Public Group, Public Group, has been created, with User1, User2,
      User3 and User4 as members. User1 and User4 have each posted in it.
- [ ] A Public Group, Approval Group, has been created with its Posting
      Permissions set to 'Requires Approval'. User5 has been created and is its
      admin, and User1 and User2 are members.
- [ ] User1 is a member of more groups than fit on one page of the feed menu
      (more than 20).
- [ ] The feeds hold more than one page of posts (more than 20), including
      posts from today, from earlier this week, from earlier this month, and
      from more than a month ago.
- [ ] A site moderator has been created.

#### A user's profile

- [ ] As a user, a profile shows only the posts I can see.
    - As User1:
        - Open User1's profile.
            - **Confirm User1's PUBLIC and PRIVATE posts are shown.**
            - **Confirm User1's post in Public Group is not shown.**
    - As User2:
        - Open User1's profile.
            - **Confirm User1's PUBLIC and PRIVATE posts are shown.**
    - As User3:
        - Open User1's profile.
            - **Confirm only User1's PUBLIC post is shown.**

#### Time window

- [ ] As a user, I can limit a feed to recent posts.
    - As User1:
        - On the Everything feed, open the time menu, which shows "All Time".
        - Choose "Last Day".
            - **Confirm only posts from the last day are shown.**
        - Choose "Last Week".
            - **Confirm posts from the last week are shown, and nothing older.**
        - Choose "Last Month".
            - **Confirm posts from the last 30 days are shown, and nothing older.**
        - Change the sort to "Most Activity".
            - **Confirm the time window is still "Last Month".**
        - Choose "All Time".
            - **Confirm posts from more than a month ago are shown again.**

#### Paging and refreshing

- [ ] As a user, I can page through a long feed.
    - As User1:
        - Open the Everything feed.
            - **Confirm it shows 20 posts and the paging controls.**
        - Go to the next page.
            - **Confirm none of the first page's posts are repeated.**
        - Go to the last page.
            - **Confirm there's no next page.**

- [ ] As a user, I can refresh a feed to see new posts.
    - As User1:
        - Open the Everything feed.
    - As User2:
        - Make a post.
    - As User1:
        - Click "Refresh".
            - **Confirm User2's new post appears at the top.**

#### The feed menu

- [ ] As a user, the feed menu lists the groups I'm a member of.
    - As User1:
        - Open the feed menu.
            - **Confirm it lists the groups User1 is a confirmed member of, and no others.**
            - **Confirm it shows the first page of groups, with controls to page through the rest.**
        - Go to the next page of groups.
            - **Confirm the rest of User1's groups are listed.**

#### Moderated posts

- [ ] As a member of a group that requires approval, my pending post shows only to me.
    - As User1:
        - Post in Approval Group.
            - **Confirm the post shows in Approval Group's feed for User1, marked "pending" with a clock icon.**
    - As User2:
        - Open Approval Group's feed.
            - **Confirm User1's pending post isn't shown.**
        - Open the Everything feed.
            - **Confirm User1's pending post isn't shown.**

- [ ] As a user, a post rejected by a group's moderators disappears from feeds for everyone but its author.
    - As User1:
        - Post in Approval Group.
    - As User5:
        - Reject User1's post from the group's moderation queue.
    - As User2:
        - Open Approval Group's feed and the Everything feed.
            - **Confirm User1's rejected post isn't shown in either.**
    - As User1:
        - Open Approval Group's feed.
            - **Confirm the post is still shown to User1, replaced with "Post removed by a Group moderator."**

- [ ] As a user, a post removed by site moderators disappears from feeds for everyone but its author.
    - As User2:
        - Flag User1's PUBLIC post.
    - As the site moderator:
        - Reject the flag from the admin moderation queue.
    - As User3:
        - Open the Global feed.
            - **Confirm User1's post isn't shown.**
    - As User1:
        - Open User1's profile.
            - **Confirm the post is still shown to User1, replaced with "Post removed by a Site moderator."**

- [ ] As a user, posts by a user whose profile site moderators rejected disappear from every feed.
    - As User2:
        - Flag User3's profile.
    - As the site moderator:
        - Reject the flag.
    - As User1:
        - Open the Global feed and Public Group's feed.
            - **Confirm none of User3's posts are shown.**
    - As User3:
        - Open User3's profile.
            - **Confirm User3's own posts aren't shown either.**

- [ ] As a user, posts in a group site moderators rejected disappear from every feed.
    - As User2:
        - Flag Public Group.
    - As the site moderator:
        - Reject the flag.
    - As User1:
        - Open the Everything feed.
            - **Confirm none of Public Group's posts are shown, including User1's own.**

#### Blocks

- [ ] As a user, posts by someone on either side of a block don't appear in any of my feeds.
    - As User4:
        - Open the Global feed and Public Group's feed.
            - **Confirm none of User1's posts are shown.**
    - As User1:
        - Open the Global feed and Public Group's feed.
            - **Confirm none of User4's posts are shown.**
