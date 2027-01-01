---
status: backlog
priority: unprioritized
labels: Post,feature
gh-issue: 188,519
code:
  - database/initialization-scripts/schema.sql
  - web-application/client/components/posts/Post/Post.js
---

## Show That a Shared Post Was Deleted

When a post is deleted, posts that shared it look as if they never shared
anything. Someone's comment about it is left with no sign of what it was
about.

Deleting it sets `shared_post_id` to null on the posts that shared it, and
null also means that nothing was shared. There are two suggestions on GitHub
for telling them apart:

- A `has_shared_post` column on `posts` (#188). If it's true and
  `shared_post_id` is null, the shared post was deleted.
- A reserved block of UUIDs that stand for things, such as "a deleted post"
  (#519). It could mark moderated posts and users too. But every ID we
  generate would need checking against the block, and so would all the ones we
  have.

The first is much simpler, and it's enough for this. Posts whose shared post
is already gone can't be told apart, whichever we choose.
