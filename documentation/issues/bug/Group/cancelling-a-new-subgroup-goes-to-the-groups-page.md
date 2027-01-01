---
status: backlog
severity: medium
labels: Group,bug
gh-issue: 444
code:
  - web-application/client/components/groups/form/GroupForm.js
---

## Cancelling a New Subgroup Goes to the Groups Page

"Cancel" on the form for creating a subgroup goes to `/groups`, rather than
back to the group it was being created in. `GroupForm`'s `cancel()` always
calls `navigate('/groups')`.

To see it, open a group's Subgroups, press "Create Subgroup", then "Cancel".

Possible fix: when there's a `parentId`, go to `/group/<parent's
slug>/subgroups`.
