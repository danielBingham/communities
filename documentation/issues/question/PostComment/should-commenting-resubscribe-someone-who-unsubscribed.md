---
status: backlog
priority: unprioritized
labels: PostComment,PostSubscription,question
code:
  - web-application/server/controllers/PostCommentController.js
---

## Should Commenting Resubscribe Someone Who Unsubscribed?

Commenting on a post subscribes the commenter to it, unless they already are,
or have unsubscribed from its group. Unsubscribing from a post deletes the
subscription, so nothing records that they did, and their next comment on it
subscribes them again.

That includes the post's author, who's subscribed when they post. A comment in
`postPostComments()` says "Don't subscribe post authors to their own posts",
but nothing checks for them. An author who has unsubscribed from their post,
and then answers one last question on it, starts getting notifications again.

Possible answers:

- Yes. Commenting is a sign of interest, and they can unsubscribe again. Then
  the comment in the code is wrong, and should say so.
- No. Someone who has unsubscribed stays that way until they subscribe. That
  needs a record of it: a `status` on `post_subscriptions`, as
  `group_subscriptions` has.
- Only for others: leave authors out, as the comment says.

If it changes, change the two tests that refer to this question, in
`postPostComments/subscriptions.spec.js` in
`web-application/test/integration/suites/PostCommentController/`, which check what it
does today.
