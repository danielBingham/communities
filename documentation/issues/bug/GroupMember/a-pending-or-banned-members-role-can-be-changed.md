---
status: backlog
severity: low
labels: GroupMember,bug
gh-issue: 550
code:
  - packages/backend/services/validation/GroupMemberValidation.js
---

## A Pending or Banned Member's Role Can Be Changed

`PATCH /group/:groupId/member/:userId` lets a group's admin change a member's
`role` whatever their `status` is, so there can be a pending admin or a banned
one. The app only offers it for confirmed members.

- Someone invited, then made an admin, becomes an admin as soon as they
  accept.
- Someone banned, then made an admin or a moderator, can't be unbanned.
  Changing an admin's membership is refused, so the same request to unban them
  answers with a 403.

Neither gives anyone powers while they're pending or banned, since permissions
check the status too.

Possible fix: in `GroupMemberValidation`, refuse a change of `role` unless the
member's `status` is, or is being changed to, `member`.
