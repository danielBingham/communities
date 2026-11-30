## [Delete Post](documentation/testing/test-cases/Post/delete/full-regression.md)

Test cases related to deleting posts.

Deleting posts made to a group is covered separately in
[Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/).

The links and sample media are the ones [Create Post](documentation/testing/test-cases/Post/create/)
uses.

### [Smoke Test](documentation/testing/test-cases/Post/delete/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] A site moderator has been created.
- [ ] Sample images and links are available to attach.

#### Cases

- [ ] As a user, I can delete a private post with a link. (covered: e2e)
    - As User1:
        - Create a private post with a link.
    - As User2:
        - Comment and react to the post.
    - As User1:
        - Delete the post.
        - Attempt to view the post.
            - **Confirm it's gone.**
    - As User2:
        - Attempt to view the post.
            - **Confirm it's gone.**

- [ ] As a user, I can delete a public post with an image that has been shared. (covered: e2e)
    - As User1:
        - Create a public post with an image.
    - As User2:
        - Comment and react to the post.
        - Share the post.
    - As User1:
        - Delete the post.
        - Attempt to view the post.
            - **Confirm it's gone.**
    - As User2:
        - Attempt to view the post.
            - **Confirm it's gone.**
            - **Confirm the share no longer shows it.**

- [ ] As a user, I can delete a public post with a link that has been shared. (covered: e2e)
    - As User1:
        - Create a public post with a link.
    - As User2:
        - Comment and react to the post.
        - Share the post.
    - As User1:
        - Delete the post.
        - Attempt to view the post.
            - **Confirm it's gone.**
    - As User2:
        - Attempt to view the post.
            - **Confirm it's gone.**
            - **Confirm the share no longer shows it.**

- [ ] As a user, I'm asked to confirm before a post is deleted. (covered: e2e)
    - As User1:
        - Choose "Delete" from one of your posts' menus.
            - **Confirm you're asked whether you're sure.**
        - Click "Cancel".
            - **Confirm the post is still there, after a reload too.**

- [ ] As a user, I can only delete my own posts. (covered: e2e)
    - As User2:
        - Open the menu on one of User1's posts.
            - **Confirm it doesn't offer "Delete".**
        - Open the menu on one of your own posts.
            - **Confirm it offers "Delete".**

#### Basics

- [ ] As an unauthenticated visitor, I cannot delete a post. (covered: integration)
    - As unauthenticated user:
        - Attempt to delete any post.
            - **Confirm the request is refused.**

- [ ] As a user, deleting a post that doesn't exist is not found. (covered: integration)
    - As User1:
        - Attempt to delete a post id that does not exist.
            - **Confirm a not found result.**
        - Delete one of your own posts, then attempt to delete it again.
            - **Confirm a not found result.**

#### Notifications

- [ ] As a user, a notification about a post that's since been deleted opens to a not-found page.
    - As User1:
        - Make a post mentioning User2.
    - As User2:
        - **Confirm a notification of the mention is received.**
    - As User1:
        - Delete the post.
    - As User2:
        - Open the notification.
            - **Confirm the app says the post doesn't seem to exist, rather than erroring.**

### [Permissions](documentation/testing/test-cases/Post/delete/permissions.md)
