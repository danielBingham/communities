## [Read Post](documentation/testing/test-cases/Post/read/full-regression.md)

Cases covering reading posts and post visibility permissions.

Posts made to a group are covered separately in
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### [Smoke Test](documentation/testing/test-cases/Post/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] User5 has been created and has a pending friend request to User1.
- [ ] A site moderator has been created.
- [ ] Sample images are available to upload.
- [ ] User1 has made a third PUBLIC feed post, which site moderators have
      removed.

#### Cases

- [ ] As a user, a post I cannot see is not reachable by permalink. (covered: e2e)
    - As User1:
        - Make a private post and copy its permalink.
    - As User3:
        - Open the permalink in the browser.
            - **Confirm the post is not shown and a not found page renders.**

- [ ] As a user, I can copy a link to a post. (covered: e2e)
    - As User1:
        - Open a post's menu and choose "Copy Link".
            - **Confirm the app says the link was copied.**
        - Paste the link into the browser's address bar.
            - **Confirm it opens the post.**

- [ ] As a user, a long post is shortened until I choose to see all of it. (covered: e2e)
    - As User1:
        - Make a post longer than 1,000 characters.
            - **Confirm the feed shows its first 1,000 characters, followed by "...", and a "Show More." link.**
        - Click "Show More."
            - **Confirm the whole post shows.**

- [ ] As a user, I can page through the images in a post. (covered: e2e)
    - As User1:
        - Make a post with three images, and find it on the feed.
            - **Confirm it shows the first image, and "1 / 3".**
            - **Confirm there's a "Next item" button, and no "Previous item" button.**
        - Click "Next item".
            - **Confirm it shows the second image, and "2 / 3".**
        - Click "Next item".
            - **Confirm it shows the third image, and "3 / 3", and no "Next item" button.**
        - Click "Previous item".
            - **Confirm it shows the second image again, and "2 / 3".**

#### Basics

- [ ] As a user, I can view my own post. (covered: integration)
    - As User1:
        - Make a public post and open it.
            - **Confirm the post is returned.**

- [ ] As an unauthenticated visitor, I cannot view a post. (covered: integration)
    - As unauthenticated user:
        - Attempt to open a post permalink.
            - **Confirm the request is refused.**

- [ ] As a user, a post that doesn't exist is not found. (covered: integration)
    - As User1:
        - Open a permalink for a post id that does not exist.
            - **Confirm a not found result.**

- [ ] As a user, a post I cannot view is not found rather than forbidden. (covered: integration)
    - As User3:
        - Open a permalink for User1's private post.
            - **Confirm a not found result rather than a permission error.**

#### Moderated posts

- [ ] As a user, a post site moderators removed isn't found by its link, except by its author and site moderators.
    - As User2:
        - Open the removed post by its link.
            - **Confirm the app says the post doesn't seem to exist.**
    - As User1:
        - Open the removed post by its link.
            - **Confirm the post shows "Post removed by a Site moderator", with the moderator's explanation if they gave one, and not its content.**
    - As the site moderator:
        - Open the removed post by its link.
            - **Confirm the post shows "Post removed by a Site moderator".**

### [Permissions](documentation/testing/test-cases/Post/read/permissions.md)
