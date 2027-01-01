---
status: backlog
severity: medium
labels: GroupMember,bug
code:
  - packages/backend/services/validation/GroupMemberValidation.js
---

## Banning a Member Who's Already Banned Fails

Setting a group member's status to the one they already have does nothing, for
every status but `banned`. A moderator who sends `banned` for a banned member
gets a 400: "Invalid status 'banned'."

It takes two moderators to reach it in the app. If one bans a member while the
other has the member list open, the other is still offered "Ban Member", and
sees the error when they use it. The member is banned either way.

It would also stop a client that sends the whole member from changing a banned
member's role. Ours only sends what changes.

Possible fix: only check the new status when it isn't the existing one, as the
other statuses do. If un-banning is meant to be the only change allowed, say so
in the error's message instead.

Once it's decided, finish or remove the skipped integration test ("Should
accept a no-op status of 'banned' from a Group Moderator", in
`web-application/test/integration/suites/GroupMemberController/patchGroupMember.spec.js`).
