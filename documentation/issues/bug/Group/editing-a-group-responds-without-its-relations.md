---
status: backlog
severity: low
labels: Group,bug
code:
  - web-application/server/controllers/GroupController.js
  - web-application/server/controllers/LinkPreviewController.js
  - web-application/server/controllers/admin/BlocklistController.js
---

## Editing a Group Responds Without Its Relations

`GroupController.patchGroup()` calls `getRelations()` without an `await`, so
`PATCH /group/:id` always responds with `relations: {}` in place of the user's
subscription to the group. If `getRelations()` failed, nothing would handle its
error either.

A user sees nothing: the app already has the subscription from loading the
group.

`LinkPreviewController.postLinkPreviews()` and
`BlocklistController.patchBlocklist()` have the same mistake. Their
`getRelations()` never returns anything, so it makes no difference yet.

Possible fix: add the `await` to all three. The integration test in
`GroupController/patchGroup.spec.js` ("Should return the updated entity and its
relations") only checks that `relations` is there: have it check for the
subscription.
