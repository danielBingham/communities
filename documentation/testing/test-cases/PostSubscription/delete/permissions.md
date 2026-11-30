## [Delete PostSubscription](documentation/testing/test-cases/PostSubscription/delete/permissions.md)

Cases covering unsubscribing from posts.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post.
- [ ] User2 has been created and has subscribed to User1's post.
- [ ] User3 has been created and has subscribed to User1's post.

#### Subscriptions

- [ ] An unauthenticated visitor **cannot** unsubscribe from a post.
- [ ] A user **can** unsubscribe from a post they can view.
- [ ] The author **can** unsubscribe from their own post.
- [ ] A user **cannot** unsubscribe another user from a post.
- [ ] A user **cannot** unsubscribe from a post they can no longer view (for example, after the post's author blocks them).
