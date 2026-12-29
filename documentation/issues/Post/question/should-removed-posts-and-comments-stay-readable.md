---
status: backlog
severity: low
labels: Post,PostComment,GroupModeration,SiteModeration,question
code:
  - web-application/server/controllers/PostController.js
  - web-application/server/controllers/PostCommentController.js
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/components/posts/PostComment/PostComment.js
---

## Should Removed Posts and Comments Stay Readable?

When moderators reject a post or a comment, the app shows "Post removed by a
Group moderator" (or Site moderator) in place of its text. For most of them
that's only the client hiding it: the server still sends the text to anyone
who could see it before.

That was intentional. We first built moderation so that all of its decisions
could be audited publicly. We've since reconsidered whether that makes sense,
and how to approach it if we do want a public audit log of some sort. The
moderation system as a whole needs an overhaul, and this is part of it.

What the API sends today:

- A post a group's moderators rejected, from `getPost()`. People can still
  comment on it, too.
- A comment group or site moderators rejected, from `getPost()` and
  `getPostComments()`.
- Either kind of rejected post, through a post that shares it:
  `getRelations()` loads shared posts without looking at their moderation.
  `getPost()` refuses a post site moderators rejected when it's asked for
  directly, so the two don't agree.

Possible answers:

- Keep them readable, and make it deliberate: a public audit log of moderation
  decisions, say, that shows what was removed and why, and tells authors and
  moderators that it does.
- Leave the text, files and link preview out of rejected posts and comments
  before sending them, in both controllers' `getRelations()` and wherever they
  send the entity itself. The client can still show that they were removed.
- Refuse a post group moderators rejected from `getPost()`, as for one site
  moderators rejected. Its link would then show the 404 in place of the
  notice, which changes what the manual test cases expect, and it doesn't
  cover comments or shares.

Whichever it is, the integration tests need to match. The ones for comments
expect the text to be left out, so they're to-dos until then: they're in the
`moderation.spec.js` of `getPostComments` and `getPostComment`, in
`web-application/test/integration/suites/PostCommentController/`. Posts need
integration tests of their own: the end-to-end tests only check what the page
shows.

Three other questions depend on the same decision:

- [Should a Pending Post Be Readable by Its Link?](../../GroupPost/question/should-a-pending-post-be-readable-by-its-link.md)
- [Who Should See Why a Post Was Removed?](../../GroupModeration/question/who-should-see-why-a-post-was-removed.md)
- [Should a Removed Post's Comments Stay Open?](../../PostComment/question/should-a-removed-posts-comments-stay-open.md)
