---
status: backlog
severity: high
labels: User,UserRelationship,GroupMember,bug
gh-issue: 450,307,243
code:
  - web-application/client/components/users/InviteUsersForm/InviteUsersForm.js
  - web-application/server/controllers/UserController.js
  - web-application/server/controllers/GroupMemberController.js
---

## Email Invitations Report Errors Badly

"Invite Friends" and a group's "Email Invitations" use the same form, and when
one email in the list fails it's hard to tell what happened to the rest.

- **A comma at the end of the list fails.** The form sends the empty email
  after it, and says "'' is not a valid email address."
- **The ones that worked aren't mentioned.** `POST /users` invites everyone it
  can, then answers with a 400 if anyone failed. The form lists the failures,
  and leaves every email in the box. Sending it again after fixing the bad one
  emails everyone else a second time.
- **In a group, nobody's added.** The form adds people to the group only after
  the first request succeeds. So if one email fails, the others get an
  invitation to Communities, but not to the group.
- **Someone already in the group stops the rest.** `postGroupMembers()`
  returns at the first error, with everyone before it already added.

Possible fixes:

- Leave out empty emails in the form.
- Answer with what happened to each email, and have the form list it and keep
  only the ones that failed.
- Invite people to a group in one request, as in [Group Email Invitations Also
  Send Friend
  Requests](../GroupMember/group-email-invitations-also-send-friend-requests.md).
