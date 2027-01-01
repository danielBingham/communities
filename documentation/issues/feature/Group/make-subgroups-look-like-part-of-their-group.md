---
status: backlog
priority: unprioritized
labels: Group,feature
gh-issue: 445
code:
  - web-application/client/components/groups/form/GroupForm.js
  - web-application/server/controllers/GroupController.js
  - packages/shared/schema/Group.js
---

## Make Subgroups Look Like Part of Their Group

Too many subgroups look like groups of their own in the lists and in search.
From GitHub's issue:

- Start a subgroup's URL with its parent's, by default.
- Don't list subgroups in Discover by default.
- Add a switch to the top of the form that lists it, and takes the prefix off.
  It can be changed later.
- Change every existing subgroup to unlisted.

None of it is built: the URL comes from the subgroup's own title, and nothing
says whether a group is listed. It needs a migration, and a decision on
whether existing subgroups' URLs change, since people have linked to them.
