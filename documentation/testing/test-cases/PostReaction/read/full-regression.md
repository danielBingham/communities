## [Read PostReaction](documentation/testing/test-cases/PostReaction/read/full-regression.md)

Cases covering who can see the reactions on a post: the like and dislike
counts and the list of who reacted.

Reacting is covered in [Create PostReaction](documentation/testing/test-cases/PostReaction/create/). Likes
on comments are covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### [Manual Regression](documentation/testing/test-cases/PostReaction/read/manual-regression.md)

### Full Regression

#### Pre-requisites

None.

The Integration suite covers which reactions are sent across a block, in either
direction, by every endpoint that sends posts
(`web-application/test/integration/suites/PostReactionController/blocks.spec.js`).
All of the user interface cases are defined in the Manual Regression section
above.

### [Permissions](documentation/testing/test-cases/PostReaction/read/permissions.md)
