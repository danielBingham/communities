## [Delete CommentReaction](documentation/testing/test-cases/CommentReaction/delete/full-regression.md)

Cases covering removing likes from PostComments.

### [Manual Regression](documentation/testing/test-cases/CommentReaction/delete/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers removing likes
(`web-application/test/integration/suites/CommentReactionController/deleteCommentReaction.spec.js`):
unauthenticated users, ids in the path that aren't uuids, removing a like
that doesn't exist, only removing the current user's like, and comments that
aren't on the post.  All of the user
interface cases are defined in the Smoke Test and Manual Regression sections
above.

### [Permissions](documentation/testing/test-cases/CommentReaction/delete/permissions.md)
