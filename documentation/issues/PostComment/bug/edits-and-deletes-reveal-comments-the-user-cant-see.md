---
status: backlog
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
---

## Edits and Deletes Reveal Comments the User Can't See

What a user can't see should answer with a 404, so that it doesn't say whether
it exists. Three requests do say:

- `patchPostComment()` and `deletePostComment()`, for a comment on a post the
  user can see, by someone they have a block with. `getPostComment()` answers
  with a 404. These two only ask about the post, so they answer with a 403:
  "You are not authorized to update that PostComment."
- `patchPostComment()`, for a comment on a post the user can't see, through the
  route of one they can. It checks the comment is on the right post before
  checking anything else, and answers with a 400: "You provided the wrong
  postId in the route". A comment that doesn't exist answers with a 404.

It takes the comment's id, which is a random UUID, so there's little to gain.

Possible fixes:

- Ask `can('view', 'PostComment')` in both, and answer with a 404 when they
  can't. Group moderators need to be let through to delete: they can delete a
  comment by someone who's blocked them, and should still be able to (see
  `documentation/issues/PostComment/question/should-group-moderators-see-comments-from-users-who-block-them.md`).
- Answer with a 404 when the comment isn't on the post in the route, in both.

Once it's fixed, take the `todo` off the tests that refer to this issue, in the
`blocks.spec.js` of `patchPostComment` and `deletePostComment`, and in
`patchPostComment/validation.spec.js`, in
`web-application/test/integration/suites/PostCommentController/`.
