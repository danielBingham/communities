## [Update GroupSubscription](documentation/testing/test-cases/GroupSubscription/update/permissions.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### Permissions

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have been created.
- [ ] User1 has been created and is a member of both groups.
- [ ] User2 has been created and is **not** a member of either group.
- [ ] User3 has been created and has a pending invitation to both groups.
- [ ] User4 has been created and has been banned from both groups.
- [ ] A site moderator has been created.

#### Group notification settings

- [ ] An unauthenticated visitor **cannot** change a group notification setting.
- [ ] A member **can** change their own notification setting for the group.
- [ ] A member **cannot** change another member's notification setting.
- [ ] A non-member **cannot** subscribe to a Public Group's posts.
- [ ] A non-member **cannot** subscribe to a Private Group's posts.
- [ ] An invited member **cannot** change a notification setting for the group until they accept.
- [ ] A banned member **cannot** change a notification setting for the group they were banned from.
- [ ] A site moderator **cannot** change another user's notification setting.
