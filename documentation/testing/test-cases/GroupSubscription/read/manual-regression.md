## [Read GroupSubscription](documentation/testing/test-cases/GroupSubscription/read/manual-regression.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### [Smoke Test](documentation/testing/test-cases/GroupSubscription/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
- [ ] User1 has been created and is a member of Public Group.
- [ ] User2 has been created and has a pending invitation to Public Group.

#### Cases

- [ ] As a member, my notification setting goes away when I leave the group.
    - As User1:
        - Leave Public Group.
        - Open Public Group's profile.
            - **Confirm no notification bell is shown.**
        - Rejoin Public Group.
            - **Confirm the bell is back, set to "Mentions and Replies".**

- [ ] As an invited member, I have a notification setting only once I accept.
    - As User2:
        - Open Public Group's profile.
            - **Confirm no notification bell is shown.**
        - Accept the invitation.
            - **Confirm the bell is shown, set to "Mentions and Replies".**
