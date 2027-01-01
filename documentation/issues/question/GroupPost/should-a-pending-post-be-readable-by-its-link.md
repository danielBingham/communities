---
status: backlog
priority: unprioritized
labels: GroupPost,GroupModeration,question
gh-issue: 187
code:
  - packages/backend/services/permission/PostPermissions.js
  - packages/shared/permissions/Post/index.js
  - web-application/server/controllers/PostController.js
---

## Should a Pending Post Be Readable by Its Link?

In a group set to 'Requires Approval', a member's post is held as `pending`
until a moderator approves it. `getPosts()` leaves it out of the feeds of
everyone but its author, but anyone who can see the group's posts can read it
with its link. In a Public Group, that's any logged in user. They can comment
on it, react to it and subscribe to it too.

They can also share it, if it's public, and `getRelations()` sends a shared
post along with the share without looking at its moderation. So anyone who can
see the share is sent the pending post.

That was intentional, and we're reconsidering it with the rest of moderation:
[Should Removed Posts and Comments Stay Readable?](../Post/should-removed-posts-and-comments-stay-readable.md)
has the background.

`getPost()` only asks whether the user may view the post, and `canViewPost()`
answers for a group post with whether they may view the group's posts,
whatever the post's moderation says.

Possible answers:

- Leave it readable, so that what moderators do with a post can be seen from
  the start.
- Have `canViewPost()` refuse a group post that's `pending` to everyone but
  its author, the group's moderators and site moderators. `PostPermissions`
  would load the post's `GroupModeration` into the context. That covers
  everything that asks whether a user may view the post. `getRelations()`
  doesn't ask, so it needs to leave out pending shared posts itself.
- Check for a `pending` moderation in `getPost()`, as it does for a post site
  moderators rejected. That's a smaller change, but it leaves the comments,
  reactions, subscriptions and shares open.

Whichever it is, the case ("As a member, my pending post can't be seen by other
members, even by its link.", in
`documentation/testing/test-cases/GroupPost/create/full-regression.md`) and its
end-to-end test (in `web-application/test/e2e/suites/GroupPost/create.spec.js`)
need to match. They expect it to be hidden, so the test is a `todo` until then. So
do the integration tests of its comments, in the `moderation.spec.js` of
`getPostComments` and `postPostComments` in
`web-application/test/integration/suites/PostCommentController/`.
