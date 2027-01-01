---
status: backlog
severity: medium
labels: PostComment,bug
code:
  - web-application/server/controllers/PostCommentController.js
  - web-application/server/controllers/PostReactionController.js
---

## Comments Made or Deleted at the Same Moment Miscount Activity

Making a comment adds one to its post's `activity`, and deleting one takes it
away. Both do it by reading the post, working out the new number in
JavaScript, and writing it back, so requests that overlap overwrite each
other. Five comments made at once took a new post's activity from 1 to 3,
rather than 6.

Deleting the same comment more than once at the same moment has a similar
problem: every request can find the comment before the first deletes it, so
they all answer with a 200 and each can take one away.

The number is only used to order feeds, but nothing ever corrects it, so a
busy post, the kind it's meant to bring up, drifts the furthest.

`PostReactionController` keeps the same number the same way, so it should have
the same problem. The tests don't check it.

Possible fixes:

- Change it in the database: `UPDATE posts SET activity = activity + 1`. For a
  delete, only when a row was actually deleted.
- Count the comments and reactions when they change, as `total_posts` is for
  groups, which also corrects the ones that are already off.

Once it's fixed, take the `todo` off the tests that refer to this issue, in
`postPostComments/activity.spec.js` and `deletePostComment/activity.spec.js` in
`web-application/test/integration/suites/PostCommentController/`.
