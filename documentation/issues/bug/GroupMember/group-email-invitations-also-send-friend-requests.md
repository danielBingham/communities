---
status: backlog
severity: high
labels: GroupMember,UserRelationship,User,bug
gh-issue: 372
code:
  - web-application/client/components/users/InviteUsersForm/InviteUsersForm.js
  - packages/backend/services/UserService.js
---

## Group Email Invitations Also Send Friend Requests

Inviting people to a group by email also sends each of them a friend request
from whoever invited them. A group's moderators invite plenty of people they
don't want as friends, and nothing on the form says it will happen.

`InviteUsersForm` invites them in two steps: it sends the emails to `POST
/users`, then adds the users that come back to the group.
`UserService.inviteUser()` is the same one "Invite Friends" uses, and it
always creates a pending `UserRelationship`.

Possible fix: invite people to a group in one request that knows it's for a
group, and leave out the friend request. That also removes the second step
that [Email Invitations Report Errors
Badly](../User/email-invitations-report-errors-badly.md) is partly about.
