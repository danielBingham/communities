## [Read GroupSubscription](documentation/testing/test-cases/GroupSubscription/read/permissions.md)

Cases covering a member's notification setting for a group: "Posts",
"Mentions and Replies" or "Unsubscribe".

### Permissions

#### Pre-requisites

- [ ] A Private Group, Private Group, has been created.
- [ ] User1 has been created and is a member of Private Group.
- [ ] User2 has been created and is **not** a member of Private Group.
- [ ] User3 has been created and has a pending invitation to Private Group.
- [ ] User4 has been created and has been banned from Private Group.
- [ ] A site moderator has been created.

#### Group notification settings

- [ ] An unauthenticated visitor **cannot** read a group notification setting.
- [ ] A member **can** read their own notification setting for the group.
- [ ] A member **cannot** read another member's notification setting.
- [ ] A non-member **cannot** read a notification setting for the group.
- [ ] An invited member **cannot** read a notification setting for the group until they accept.
- [ ] A banned member **cannot** read a notification setting for the group they were banned from.
- [ ] A site moderator **cannot** read another user's notification setting.
