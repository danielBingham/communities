---
status: backlog
severity: high
labels: Post,bug
gh-issue: 183
code:
  - web-application/client/pages/posts/views/PostView.js
  - web-application/client/components/posts/Post/Post.js
  - web-application/client/components/posts/Post/PostDotsMenu/DeletePost
---

## Deleting a Post From Its Own Page Leaves It Blank

Deleting a post from its own page sometimes shows the "404 Error" page and
sometimes leaves the middle of the page empty. Which one depends on how the
page was opened:

- From a link, a notification or a reload: empty.
- From a feed: the 404.

The address stays the deleted post's in both. It isn't only in Safari, as
first reported: it's the same in Chromium.

Neither is a good answer to having just deleted something.

Possible fix: after a post is deleted from its own page, go to the feed it was
in: the group's, or the author's profile. `PostView` should show the 404
whenever the post is missing and nothing is loading, too.
