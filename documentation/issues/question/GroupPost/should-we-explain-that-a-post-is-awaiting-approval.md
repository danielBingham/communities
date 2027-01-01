---
status: backlog
priority: unprioritized
labels: GroupPost,question
code:
  - web-application/client/components/groups/moderation/ModerateForGroup/ModerateForGroup.js
  - web-application/client/components/posts/PostForm/PostForm.js
---

## Should We Explain That a Post Is Awaiting Approval?

When a member posts in a group set to 'Requires Approval', they're taken back
to the group's feed, where their post has a small "pending" label. Nothing
says what that means: that nobody else will find the post on a feed until a
moderator approves it. The group's profile says "Posts Require Approval", but
doesn't connect it to the post.

The manual test case expects a message explaining that the post is awaiting
approval. Is the label enough, or should there be a message?

Possible answers:

- The label is enough. Drop the message from the case.
- Explain it on the post, to its author: "Awaiting approval by the group's
  moderators", say, in place of "pending" or beside it.
- Explain it in the post form, before they post.

Whichever it is, the case ("As a member of a group set to 'Requires
Approval', I am told my post is pending.", in
`documentation/testing/test-cases/GroupPost/create/full-regression.md`) and
its end-to-end test (in
`web-application/test/e2e/suites/GroupPost/create.spec.js`) need to change to
match. The test is a `todo` until then.
