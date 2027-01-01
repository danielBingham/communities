---
status: backlog
severity: medium
labels: Group,Post,GroupSubscription,bug
gh-issue: 556,309
code:
  - web-application/server/controllers/PostController.js
  - web-application/server/controllers/GroupSubscriptionController.js
  - web-application/server/controllers/UserController.js
  - packages/backend/services/permission/GroupPostPermissions.js
  - packages/backend/services/permission/GroupPermissions.js
---

## Using a Deleted Group's Page Fails With a Server Error

When a group is deleted while someone has its page open, some of what they do
next answers with a 500 rather than a 404:

- `GET /posts?groupId=`: refreshing or sorting the feed, and pulling to
  refresh in the apps.
- `POST /posts`, posting to the group.
- `PATCH /group/:groupId/subscription`, changing its notification setting.
- `GET /users?isGroupMember=`.

The rest (the group, its members, its moderations, joining and leaving)
already answer with a 404. In these four, the permission check is given only a
`groupId`. `ensureContext()` can't load the group, and throws a
`missing-context` ServiceError that nothing turns into a 404.

The feed then shows "Attempt to retrieve posts failed with a server-error" and
asks the user to report a bug. In the apps this used to be a spinner that
never stopped.

To see it, open a group's page, delete the group as its admin in another
browser, and press "Refresh" on the first.

Possible fix: load the group first in each of these, and answer with a 404
when it's gone. The client could then show the group's "not found" page. [Some
Group Subscription Changes Fail With a Server
Error](../GroupSubscription/some-group-subscription-changes-fail-with-a-server-error.md)
is about the same endpoint.
