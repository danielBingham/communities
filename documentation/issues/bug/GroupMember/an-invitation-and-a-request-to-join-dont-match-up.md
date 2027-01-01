---
status: backlog
severity: medium
labels: GroupMember,bug
gh-issue: 322
code:
  - packages/backend/services/GroupMemberService.js
  - packages/backend/services/permission/GroupMemberPermissions.js
---

## An Invitation and a Request to Join Don't Match Up

When someone has been invited to a group and someone asks for them to join it,
both sides have agreed, so they should become a member. Instead the second one
is refused:

- Invited, then they ask to join: 403, "You are not authorized to add members
  to that Group."
- They asked to join, then they're invited: 409, "That member has already been
  added to that Group."

The buttons change once the page knows about the other side, so it takes a
page that was open before, or inviting by email someone who's already asked.

Possible fix: in `inviteGroupMember()`, when the existing member is
`pending-invited` and the user is asking for themselves, or is
`pending-requested` and a moderator is inviting them, update them to `member`,
subscribe them to the group, and send the notification for it.
