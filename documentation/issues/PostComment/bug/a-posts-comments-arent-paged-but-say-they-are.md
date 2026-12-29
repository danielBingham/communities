---
status: backlog
severity: low
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/daos/PostCommentDAO.js
---

## A Post's Comments Aren't Paged, but Say They Are

`getPostComments()` returns every comment on the post, whatever `page` it's
asked for, but its `meta` describes pages of 20. For a post with 22 comments
it returns all 22, and says that they're page 1 of 2. Anything that follows
the `meta` would ask for page 2 and get the same 22 again.

Nothing in the app uses this endpoint to show a post's comments today: they
come with the post, from `getPost()`.

Possible fixes:

- Page it: pass `request.query.page` to `selectPostComments()` and
  `getPostCommentPageMeta()`, which both take it.
- Leave it returning everything, and have the `meta` say so.

`meta.count` is also a string (`"22"`), since that's how PostgreSQL's driver
returns a `COUNT(*)`.

Once it's fixed, take the `todo` off the test in
`getPostComments/main.spec.js`, in
`web-application/test/integration/suites/PostCommentController/`. It passes with
either.
