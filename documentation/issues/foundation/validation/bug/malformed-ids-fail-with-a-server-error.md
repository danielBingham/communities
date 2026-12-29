---
status: backlog
severity: low
labels: foundation,bug
code:
  - web-application/server/router.js
  - web-application/server/controllers/FileController.js
  - web-application/server/controllers/GroupController.js
  - web-application/server/controllers/GroupMemberController.js
  - web-application/server/controllers/LinkPreviewController.js
  - web-application/server/controllers/PostCommentController.js
  - web-application/server/controllers/PostController.js
  - web-application/server/controllers/PostReactionController.js
  - web-application/server/controllers/UserController.js
  - web-application/server/controllers/UserRelationshipController.js
  - web-application/server/controllers/admin/AdminPostCommentsController.js
  - web-application/server/controllers/admin/BlocklistController.js
  - web-application/server/controllers/admin/SiteModerationController.js
---

## Malformed IDs Fail With a Server Error

Most endpoints with an ID in their route give it to the database without
checking that it's a UUID. PostgreSQL refuses to compare anything else to a
`uuid` column, so a malformed ID gets a 500 ("Something went wrong on the
backend in a way we couldn't handle") in place of a 400 or a 404.

These do it with `not-a-uuid` as the ID:

| Routes | Methods |
| ------ | ------- |
| `/upload/:id/image`, `/upload/:id/video` | `POST` |
| `/file/:id` | `GET`, `PATCH` |
| `/file/:id/source` | `GET` |
| `/link-preview/:id` | `GET` |
| `/user/:id` | `GET`, `PATCH`, `DELETE` |
| `/user/:userId/relationships` | `GET`, `POST` |
| `/user/:userId/relationship/:relationId` | `GET`, `PATCH`, `DELETE` |
| `/group/:id` | `GET`, `PATCH` |
| `/group/:groupId/members` | `GET`, and `POST` with a malformed `userId` |
| `/group/:groupId/member/:userId` | `GET`, `PATCH`, `DELETE` |
| `/post/:id` | `GET`, `PATCH`, `DELETE` |
| `/post/:postId/reactions`, `/post/:postId/reaction` | `POST`; `PATCH`, `DELETE` |
| `/post/:postId/comments` | `GET`, `POST` |
| `/post/:postId/comment/:id` | `GET`, `PATCH`, `DELETE` |
| `/admin/moderation/:id` | `GET` |
| `/admin/blocklist/:id` | `GET`, `PATCH`, `DELETE` |
| `/admin/user/:userId/post_comments` | `GET` |

The app doesn't show it. Its links always have real IDs, and a mistyped link
to a post gets the same "That post does not seem to exist" as one that isn't
there.

`POST /post/:postId/subscriptions` and `PATCH /group/:groupId/subscription`
answer with a 500 as well, but for another reason, and have issues of their
own.

Possible fixes:

- Validate the ID at the start of each handler, with its entity's Schema, as
  `deleteGroup()` does.
- Validate them all in one place, with `router.param()`. A few parameters
  aren't UUIDs (`:slug`, `:name`, `:queue`, and Stripe's IDs), so it would need
  to go by name.

Once it's fixed, take the `skip` off the integration tests of it, and settle
which of a 400 and a 404 each should get. They're the ones for a malformed or
non-UUID ID in:

- `GroupController/patchGroup.spec.js`
- `GroupMemberController/postGroupMembers.spec.js`
- `GroupMemberController/patchGroupMember.spec.js`
- `GroupMemberController/deleteGroupMember.spec.js`
- `UserController/getUser.spec.js`
- `UserRelationshipController/getUserRelationship.spec.js`

(in `web-application/test/integration/suites/`), and take the notes off the
cases in `Group/update/full-regression.md` and
`GroupMember/delete/full-regression.md` (in `documentation/testing/test-cases/`).
