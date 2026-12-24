## [Read GroupSubscription](documentation/testing/test-cases/GroupSubscription/read/smoke-test.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### Smoke Test

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 has been created and is a member of Public Group.
- [ ] User2 has been created and is **not** a member of Public Group.

#### Cases

- [ ] As a member, I can see my notification setting for a group. (covered: e2e)
    - As User1:
        - Open Public Group's profile.
            - **Confirm the notification bell shows User1's current setting.**
        - Open the bell's menu.
            - **Confirm it offers "Posts", "Mentions and Replies" and "Unsubscribe", each with an explanation.**

- [ ] As a non-member, I have no notification setting for a group. (covered: e2e)
    - As User2:
        - Open Public Group's profile.
            - **Confirm no notification bell is shown.**
