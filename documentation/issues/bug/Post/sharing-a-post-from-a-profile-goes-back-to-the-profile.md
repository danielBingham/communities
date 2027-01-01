---
status: backlog
severity: high
labels: Post,bug
gh-issue: 319
code:
  - web-application/client/components/posts/Post/PostReactions/PostReactions.js
  - web-application/client/components/posts/PostForm/PostForm.js
---

## Sharing a Post From a Profile Goes Back to the Profile

After sharing a post from someone else's profile, the user is sent back to
that profile, where their new post isn't shown. Nothing says it worked, and
it's easy to share it again.

`sharePost()` opens the form with the page it came from as its `origin`, and
`PostForm` goes back to `origin` once it's posted. From the home feed that
shows the new post. From a profile or a group it doesn't.

Possible fixes: go to the new post when `origin` is somewhere it won't show,
or go back and say "Your post was shared", with a link to it.
