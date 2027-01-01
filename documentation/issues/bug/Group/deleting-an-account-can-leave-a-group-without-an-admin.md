---
status: backlog
severity: medium
labels: Group,GroupMember,User,bug
gh-issue: 33
code:
  - web-application/server/controllers/UserController.js
  - packages/backend/services/permission/GroupMemberPermissions.js
---

## Deleting an Account Can Leave a Group Without an Admin

The last admin of a group can't leave it: "You may not remove the last admin
from a group." But they can delete their account, and `deleteUser()` doesn't
check what they're the only admin of. Their membership is deleted with them,
and the group is left with no one who can change its settings, approve posts
to it, promote anyone or delete it. Only a site moderator can, and there's
nothing in the app to tell them.

To see it, make a group with one other member, and delete the account that
made it.

Possible fixes:

- Before deleting an account, list the groups it's the only admin of, and ask
  the user to promote someone or delete each one. It's the clearest, but it
  gets in the way of someone leaving.
- Promote someone automatically: the longest-standing moderator, or member if
  there are none, and notify them.
- Delete groups with no other members along with the account.

The first two can be combined, with the second for when the user doesn't
choose.
