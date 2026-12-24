## [Update GroupSubscription](documentation/testing/test-cases/GroupSubscription/update/smoke-test.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 and User2 have been created and are members of Public Group.

#### Cases

- [ ] As a member, I can get notified of every new post in a group. (covered: e2e)
    - As User1:
        - Open Public Group's profile, open the notification bell, and choose "Posts".
            - **Confirm the bell now shows "Posts".**
    - As User2:
        - Post in Public Group.
    - As User1:
        - **Confirm a notification of User2's new post is received.**

- [ ] As a member, I can unsubscribe from a group. (covered: e2e)
    - As User1:
        - Choose "Unsubscribe" from Public Group's notification bell.
            - **Confirm the bell now shows "Unsubscribe".**
    - As User2:
        - Post in Public Group, and mention User1 in the post.
    - As User1:
        - **Confirm no notification is received for the post or the mention.**
