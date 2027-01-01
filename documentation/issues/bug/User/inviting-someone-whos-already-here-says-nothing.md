---
status: backlog
severity: medium
labels: User,UserRelationship,bug
gh-issue: 237
code:
  - web-application/client/components/users/InviteUsersForm/InviteUsersForm.js
  - packages/backend/services/UserService.js
---

## Inviting Someone Who's Already Here Says Nothing

When someone invites a friend who already has an account, we send a friend
request instead, and don't say so. They're taken to their Invitations, where
the friend isn't listed: with no other invitations it says "0 Invitations", as
if it had failed.

Possible fix: say that it was sent, and list the friend requests someone has
sent along with their invitations.
