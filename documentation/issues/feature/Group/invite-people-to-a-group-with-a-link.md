---
status: backlog
priority: unprioritized
labels: Group,GroupMember,User,feature
gh-issue: 420
code:
  - web-application/client/pages/group/views/GroupEmailInviteView.js
  - packages/backend/services/TokenService.js
---

## Invite People to a Group With a Link

Let a group's moderators make a link that anyone can follow to join the group,
registering first if they need to. Today they can only invite people by email
or by name.

It needs to be something they can turn off, and probably that expires or works
a limited number of times. Share the work with [Invite Friends With a
Link](../UserRelationship/invite-friends-with-a-link.md).
