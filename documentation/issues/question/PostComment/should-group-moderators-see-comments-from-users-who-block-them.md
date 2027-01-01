---
status: backlog
priority: unprioritized
labels: PostComment,UserRelationship,question
code:
  - web-application/server/controllers/PostCommentController.js
  - web-application/server/controllers/PostController.js
  - packages/backend/services/permission/PostCommentPermissions.js
---

## Should Group Moderators See Comments From Users Who Block Them?

A block hides two users' comments from each other, and a group's moderators
are no exception, even in their own group. If a member blocks a moderator,
the moderator no longer sees the member's comments on the group's posts:
`getPost()` and `getPostComments()` leave them out, and `getPostComment()`
answers with a 404. Someone else has to flag a comment before the moderator
learns of it.

A group's member list does make an exception: moderators see everyone,
because "you can't stay in a group by blocking its moderators"
(`GroupMemberController`). A moderator can also delete a comment by someone
who's blocked them, if they have its id.

Possible answers:

- They see them, on the group's posts only. The client could mark a comment as
  being from someone they have a block with.
- They don't, and flagging is enough. A moderator is a user too, and may have
  blocked someone for good reason. The moderation queue does send them a
  flagged comment, whoever it's from, but "View Context" opens the post
  without it.

If they should see them, change the test that refers to this question, in
`getPostComment/blocks.spec.js` in
`web-application/test/integration/suites/PostCommentController/`, which checks what it
does today.
