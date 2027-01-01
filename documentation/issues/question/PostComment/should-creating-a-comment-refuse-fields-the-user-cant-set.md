---
status: backlog
priority: unprioritized
labels: PostComment,question
code:
  - web-application/server/controllers/PostCommentController.js
  - packages/backend/services/validation/PostCommentValidation.js
---

## Should Creating a Comment Refuse Fields the User Can't Set?

`patchPostComment()` refuses an edit that sets `siteModerationId`,
`groupModerationId`, `createdDate` or `updatedDate`, or changes `userId` or
`postId`, with a 400. `postPostComments()` takes only `content` from the
request, so it ignores all of them and makes the comment. Validation checks
for them there too, but it's never given them.

Neither lets a user set them, so it isn't a security problem. But the manual
test case expected them to be refused when a comment is made.

Possible answers:

- Ignoring them is fine. The case now says so.
- Refuse them, as an edit does, by validating the body. The client sends the
  whole comment, so check what it sends first.

If it should refuse them, change the tests that refer to this question, in
`postPostComments/validation.spec.js` in
`web-application/test/integration/suites/PostCommentController/`, and the case in
`documentation/testing/test-cases/PostComment/create/full-regression.md`.
