## [Create CommentReaction](documentation/testing/test-cases/CommentReaction/create/full-regression.md)

Cases covering liking PostComments.

### [Manual Regression](documentation/testing/test-cases/CommentReaction/create/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers who can and cannot like a comment
(`web-application/test/integration/suites/CommentReactionController/postCommentReactions.spec.js`):
unauthenticated users, ids in the path that aren't uuids, comments that don't
exist or aren't on the post, comments on posts the user can't see, blocks in
either direction, liking your own comment, liking twice, reactions other than
'like', and cleaning the request body.  All of the user interface cases are defined
in the Smoke Test and Manual Regression sections above.

### [Permissions](documentation/testing/test-cases/CommentReaction/create/permissions.md)
