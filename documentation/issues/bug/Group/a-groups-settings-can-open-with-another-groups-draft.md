---
status: backlog
severity: high
labels: Group,bug
gh-issue: 441
code:
  - web-application/client/components/groups/form/GroupForm.js
  - web-application/client/components/groups/form/GroupEditForm.js
  - web-application/client/lib/hooks/useLocalStorage.js
---

## A Group's Settings Can Open With Another Group's Draft

The form for creating a group and the form for changing one save what's typed
under the same local storage keys: `group.draft.title`, `.about`,
`.shortDescription`, `.rules` and `.fileId`. None of the keys say which group
the draft is for. So a draft left in one form fills in the next one opened,
over that group's real title and description, and submitting it saves them to
the wrong group.

It doesn't take two tabs. To see it:

1. Open a group's Settings, change its title, and leave the page without
   saving or cancelling.
2. Open another group's Settings. Its title is the one from step 1.

Starting a new group and then opening an existing group's Settings does the
same.

Possible fix: put the group's ID in the edit form's keys, and the parent's in
the create form's (`group.draft.new.<parentId>.title`). The TECHDEBT comment
in `GroupForm` about `useLocalStorage` being called before the parent group
has loaded can go in the same change: the form waits for it now, and the type
is corrected once it has.
