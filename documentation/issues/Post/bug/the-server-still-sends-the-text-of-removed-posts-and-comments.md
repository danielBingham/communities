---
status: backlog
labels: Post,PostComment,bug
code:
  - web-application/server/controllers/PostController.js
  - web-application/server/controllers/PostCommentController.js
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/components/posts/PostComment/PostComment.js
---

## The Server Still Sends the Text of Removed Posts and Comments

When moderators reject a post or a comment, the app shows "Post removed by a
Group moderator" (or Site moderator) in place of its text. For most of them
that's only the client hiding it. The server still sends the text to anyone
who could see it before, and it can be read in the API's responses:

- A post a group's moderators rejected, from `getPost()`. They can still
  comment on it, too.
- A comment group or site moderators rejected, from `getPost()` and
  `getPostComments()`.
- Either kind of rejected post, through a post that shares it:
  `getRelations()` loads shared posts without looking at their moderation.
  `getPost()` does refuse a post site moderators rejected when it's asked for
  directly, so a share gets around that.

Possible fixes:

- Leave the text, files and link preview out of rejected posts and comments
  before sending them, in both controllers' `getRelations()` and wherever
  they send the entity itself. The client can still show that they were
  removed.
- Refuse a post group moderators rejected from `getPost()`, as for one site
  moderators rejected. Its link would then show the 404 in place of the
  notice, which changes what the manual test cases expect, and it doesn't
  cover comments or shares.

The end-to-end tests only check what the page shows, so whichever it is, it
needs integration tests of the responses. The comment endpoints have them: take
the `todo` off the ones that refer to this issue, in the `moderation.spec.js` of
`getPostComments` and `getPostComment` in
`web-application/test/integration/suites/PostCommentController/`.
