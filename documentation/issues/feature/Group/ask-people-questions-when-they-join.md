---
status: backlog
priority: unprioritized
labels: Group,GroupMember,feature
gh-issue: 404
code:
  - database/initialization-scripts/schema.sql
  - web-application/client/components/groups/GroupMembershipButton/RequestMembershipButton
  - web-application/client/components/groups/form/GroupForm.js
---

## Ask People Questions When They Join

Let a private group ask people a few questions when they ask to join, so its
moderators can tell whether they fit and have read the rules. It's common
elsewhere.

`groups.entrance_questions` and `group_members.entrance_answers` are in the
schema, but nothing uses them, and `GroupMemberValidation` refuses
`entranceAnswers`. It needs the questions in the group's settings, a form for
"Request to Join", and the answers where moderators approve requests.
