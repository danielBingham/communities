---
status: backlog
labels: GroupPost,bug
code:
  - packages/backend/services/permission/PostPermissions.js
  - packages/shared/permissions/Post/index.js
  - web-application/server/controllers/PostController.js
---

## Pending Posts Can Be Read by Their Link

In a group set to 'Requires Approval', a member's post is held as `pending`
until a moderator approves it. `getPosts()` leaves it out of the feeds of
everyone but its author, but `getPost()` doesn't check for it. It only asks
whether the user may view the post, and `canViewPost()` answers for a group
post with whether they may view the group's posts, whatever the post's
moderation says.

So anyone who can see the group's posts can read a pending post with its
link. In a Public Group, that's any logged in user. The same check guards the
post's comments, reactions and subscriptions, so they can use those too.

They can also share a pending post, if it's public, and `getRelations()` sends
a shared post along with the share without looking at its moderation. So
anyone who can see the share is sent the pending post.

Possible fixes:

- Have `canViewPost()` refuse a group post that's `pending` to everyone but
  its author, the group's moderators and site moderators. `PostPermissions`
  would load the post's `GroupModeration` into the context. That covers
  everything that asks whether a user may view the post.
  `getRelations()` doesn't ask, so it needs to leave out pending shared posts
  itself.
- Check for a `pending` moderation in `getPost()`, as it does for a post site
  moderators rejected. That's a smaller change, but it leaves the comments,
  reactions, subscriptions and shares open.

Once it's fixed, take the `todo` off the end-to-end test of it ("As a member,
my pending post can't be seen by other members, even by its link.", in
`web-application/test/e2e/suites/GroupPost/create.spec.js`), and off the
integration tests of its comments (in the `moderation.spec.js` of
`getPostComments` and `postPostComments`, in
`web-application/test/integration/suites/PostCommentController/`), and the note
off its case in
`documentation/testing/test-cases/GroupPost/create/full-regression.md`.
