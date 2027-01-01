---
status: backlog
priority: unprioritized
labels: GroupMember,feature
gh-issue: 325
code:
  - packages/backend/services/validation/GroupMemberValidation.js
  - web-application/client/components/groups/members/GroupMembersList/GroupMemberBadge/GroupMemberDotsMenu/PromoteToAdmin/PromoteToAdmin.js
---

## Let Admins Step Down to Moderator

An admin of a group can't become a moderator or a member of it. All they can
do is leave and join again. Moderators can already resign.

The server refuses any change to an admin's role, theirs included: "You are
not authorized to change an admin's role." `PromoteToAdmin` has a TODO to
offer "Step down to Moderator".

It should be refused to the last admin, as leaving is.
