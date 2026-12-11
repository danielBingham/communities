## [Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/permissions.md)

Cases covering a group's moderation queue: the posts and comments that have
been flagged to the group's moderators, and the posts waiting for approval.

The moderation status of a single post is covered in
[Read GroupModeration](documentation/testing/test-cases/GroupModeration/read/).

### Permissions

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Private Group, Private Group, have been created.
- [ ] A subgroup of Private Group, Private - Private Group, has been created.
- [ ] User1 has been created and is an admin of each group.
- [ ] User2 has been created and is a moderator of each group.
- [ ] User3 has been created and is a member of each group.
- [ ] User4 has been created and is **not** a member of any group.
- [ ] User5 has been created and has been banned from each group.
- [ ] User6 has been created and is an admin of Private Group only.
- [ ] User7 has been created and is a moderator of Private Group only.
- [ ] A site moderator has been created.

#### Groups

- [ ] An unauthenticated visitor **cannot** list a group's moderation queue. (covered: integration)
- [ ] A Group Admin **can** list the group's moderation queue. (covered: integration)
- [ ] A Group Moderator **can** list the group's moderation queue. (covered: integration)
- [ ] A Member **cannot** list the group's moderation queue. (covered: integration)
- [ ] A Non-member **cannot** list a Public Group's moderation queue. (covered: integration)
- [ ] A Non-member **cannot** list a Private Group's moderation queue. (covered: integration)
- [ ] A Banned member **cannot** list the moderation queue of the group they were banned from. (covered: integration)
- [ ] A Site moderator **can** list any group's moderation queue. (covered: integration)

#### Subgroups

- [ ] A Parent Group Admin **can** list a subgroup's moderation queue. (covered: integration)
- [ ] A Parent Group Moderator **cannot** list a subgroup's moderation queue. (covered: integration)
- [ ] A Site moderator **can** list a subgroup's moderation queue. (covered: integration)
