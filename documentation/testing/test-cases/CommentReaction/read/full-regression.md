## [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/full-regression.md)

Cases covering who can see likes on PostComments.

### [Manual Regression](documentation/testing/test-cases/CommentReaction/read/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers which likes are sent with comments, on both
`GET /post/:id` and `GET /post/:postId/comments`
(`web-application/test/integration/suites/CommentReactionController/relations.spec.js`),
including blocks in either direction.  All of the user interface cases are
defined in the Smoke Test and Manual Regression sections above.

### [Permissions](documentation/testing/test-cases/CommentReaction/read/permissions.md)
