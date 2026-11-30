## [Query Post](documentation/testing/test-cases/Post/query/smoke-test.md)

Cases covering the post lists: the Everything, Friends and Global feeds, a
group's feed, and a user's profile.

Who can see a single post is covered in
[Read Post](documentation/testing/test-cases/Post/read/) and
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created, is friends with User1, and has made a PUBLIC and
      a PRIVATE feed post.
- [ ] User3 has been created, is **not** friends with User1, and has made a
      PUBLIC and a PRIVATE feed post.
- [ ] A Public Group, Public Group, has been created. User1 is a member and has
      posted in it.
- [ ] A second Public Group, Other Group, has been created. User1 is **not** a
      member, and User3 has posted in it.

#### Cases

- [ ] As a user, my Everything feed shows my posts, my friends' posts, and posts in my groups.
    - As User1:
        - Choose "Everything" from the feed menu.
            - **Confirm User1's PUBLIC and PRIVATE posts are shown.**
            - **Confirm User2's PUBLIC and PRIVATE posts are shown.**
            - **Confirm User1's post in Public Group is shown.**
            - **Confirm none of User3's posts are shown, including User3's post in Other Group.**

- [ ] As a user, my Friends feed shows only my posts and my friends' posts.
    - As User1:
        - Choose "Friends" from the feed menu.
            - **Confirm User1's and User2's PUBLIC and PRIVATE posts are shown.**
            - **Confirm no group posts are shown.**
            - **Confirm none of User3's posts are shown.**

- [ ] As a user, the Global feed shows everyone's public posts.
    - As User1:
        - Choose "Global" from the feed menu.
            - **Confirm the PUBLIC posts of User1, User2 and User3 are shown.**
            - **Confirm no PRIVATE posts are shown, not even User1's or User2's.**
            - **Confirm no group posts are shown.**

- [ ] As a user, I can open a group's feed from the feed menu.
    - As User1:
        - Open the feed menu.
            - **Confirm Public Group is listed under the groups, and Other Group is not.**
        - Choose Public Group.
            - **Confirm Public Group's feed opens, showing only posts in Public Group.**
