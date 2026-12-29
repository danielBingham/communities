---
status: backlog
labels: UserRelationship,bug
code:
  - web-application/server/controllers/UserRelationshipController.js
  - packages/backend/services/permission/UserRelationshipPermissions.js
---

## Site Moderators Can Be Blocked Through the API

Users aren't meant to be able to block site moderators, "since they need to
moderate the site" (`UserController`). Only the client stops them: it doesn't
show "Block" on a site moderator's profile. `POST /user/:userId/relationships`
with a `status` of `blocked` accepts one.

Some things ignore a site moderator's blocks, and some don't. A blocked site
moderator can still see the user, their posts and the comments on them, but not
their comments through the comment endpoints (see
`documentation/issues/PostComment/bug/the-comment-endpoints-hide-blocked-users-comments-from-site-moderators.md`).

A user could also have blocked someone before they became a site moderator, so
refusing new blocks doesn't make it safe to assume there are none.

Possible fix: refuse it with a 403 in `canCreateUserRelationship()`, or in the
controller, when the other user can moderate the site. It needs an integration
test.
