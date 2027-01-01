---
status: backlog
severity: medium
labels: Group,GroupMember,bug
gh-issue: 326
code:
  - packages/shared/permissions/Group/index.js
  - web-application/client/components/groups/GroupProfile/GroupProfile.js
---

## Members of a Hidden Group's Subgroup Can't See Its Parent

Someone can be a member of a subgroup without being a member of its parent.
When the parent is hidden, `canViewGroup()` refuses them, so `GET /group/:id`
answers with a 404 and the subgroup's page leaves out the "Part of ..." line
it shows everyone else. Nothing tells them that the group they're in belongs
to another one.

It's the same for each type of subgroup a hidden group can have (`hidden`,
`hidden-private` and `hidden-open`).

Possible fix: let a confirmed member of a subgroup see its hidden parent the
way anyone can see a private group: its title, description and rules, but not
its posts or members. `canViewGroup()` would need to know the user's
memberships in the group's subgroups.
