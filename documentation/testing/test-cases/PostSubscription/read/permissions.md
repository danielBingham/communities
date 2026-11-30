## [Read PostSubscription](documentation/testing/test-cases/PostSubscription/read/permissions.md)

Cases covering whether you're subscribed to a post: the "Subscribe" and
"Unsubscribe" options in the post's menu. Checking a subscription to a post
you can no longer view removes the subscription.

Subscribing and unsubscribing are covered in
[Create PostSubscription](documentation/testing/test-cases/PostSubscription/create/) and
[Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created, is friends with User1, and has subscribed to
      both of User1's posts.
- [ ] User3 has been created, is **not** friends with User1, and has
      subscribed to User1's PUBLIC post.
- [ ] User4 has been created and has subscribed to User1's PUBLIC post, and
      then User1 blocked User4.
- [ ] User5 has been created and has **not** subscribed to User1's posts.
- [ ] A site moderator has been created and has subscribed to User1's
      PRIVATE post.
- [ ] A Private Group, Private Group, has been created with a post in it.
- [ ] User6 has been created, is a member of Private Group, and has subscribed
      to its post.
- [ ] User7 has been created, subscribed to Private Group's post while a
      member, and has since been banned from Private Group.

#### Feed posts

- [ ] An unauthenticated visitor **cannot** read a subscription to a post.
- [ ] A user **can** read their own subscription to a PUBLIC post.
- [ ] A confirmed friend **can** read their own subscription to a PRIVATE post.
- [ ] A user **cannot** read a subscription to a post they aren't subscribed to.
- [ ] A user **cannot** read another user's subscription to a post.
- [ ] A user blocked by the author **cannot** read their subscription to the author's post.
- [ ] A site moderator **can** read their own subscription to a PRIVATE post.

#### Group posts

- [ ] A member **can** read their own subscription to a post in their Private Group.
- [ ] A banned member **cannot** read their subscription to a post in the group they were banned from.
