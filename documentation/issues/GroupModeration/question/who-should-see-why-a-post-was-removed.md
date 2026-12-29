---
status: backlog
severity: medium
labels: GroupModeration,question
code:
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/components/posts/PostComment/PostComment.js
  - web-application/server/controllers/PostController.js
  - web-application/server/controllers/GroupModerationController.js
---

## Who Should See Why a Post Was Removed?

When a group's moderators reject a post, they can give a reason. Anyone who
can see the group's posts and opens the removed post by its link sees "Post
removed by a Group moderator with explanation:" and the reason, not just the
post's author. Comments do the same, and they stay in place under their post,
so more people come across those.

The manual test cases don't agree on whether that's right:

- `GroupPost/read/full-regression.md` has another member see "only that it was
  removed by a Group moderator", and the author see the reason.
- `GroupModeration/update/full-regression.md` has User3 see the reason User6's
  comment was removed.

Should everyone see the reason, or only the author and the moderators? It
depends on how public moderation should be:
[Should Removed Posts and Comments Stay Readable?](../../Post/question/should-removed-posts-and-comments-stay-readable.md)
has the background.

Possible answers:

- Everyone. It shows the group how its rules are applied. Moderators should
  know that when they write one, so the moderation form should say so.
- Only the author and the moderators. A reason can be personal, or repeat what
  was wrong with the post. The server sends the reason with the post, and from
  `getGroupModeration()`, so it needs to leave it out for everyone else:
  hiding it in the client isn't enough.

Whichever it is, make the two cases agree, and have the end-to-end test of
the first (in `web-application/test/e2e/suites/GroupPost/read.spec.js`) check
for it. For now, it passes with or without the reason for the other member.
