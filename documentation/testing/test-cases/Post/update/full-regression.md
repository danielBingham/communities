## [Update Post](documentation/testing/test-cases/Post/update/full-regression.md)

Test cases related to editing posts.

Editing posts made to a group is covered separately in
[Update GroupPost](documentation/testing/test-cases/GroupPost/update/).

The links and sample media are the ones [Create Post](documentation/testing/test-cases/Post/create/)
uses.

### [Smoke Test](documentation/testing/test-cases/Post/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] A site moderator has been created.
- [ ] Sample images and links are available to attach.

#### Post Editing

- [ ] As a user, I can edit a post with an image. (covered: e2e)
    - As User1:
        - Create a post with text and an image.
        - Edit the post and change the image.  Save the edit.
            - **Confirm the post updated appropriately.**
        - Edit the post and change the text. Cancel the edit.
            - **Confirm the post was not updated.**
        - Edit the post and change the image.  Cancel the edit.
            - **Confirm the post was not updated.**

- [ ] As a user, I can edit a post with a link. (covered: e2e)
    - As User1:
        - Create a post with text and a link.
        - Edit the post and change the text.  Save the edit.
            - **Confirm post updated appropriately.**
        - Edit the post and change the link: change it in the text, and click
          the "X" on the old link's preview.  Save the edit.
            - **Confirm the post updated appropriately.**
        - Edit the post and change the text. Cancel the edit.
            - **Confirm the post was not updated.**
        - Edit the post and change the link.  Cancel the edit.
            - **Confirm the post was not updated.**

- [ ] As a user, I can change who can see my post. (covered: e2e)
    - As User1:
        - Create a private post.
        - Edit the post, choose "Public" from the visibility menu, and save the edit.
            - **Confirm the post shows as "Public".**
    - As User3:
        - Go to User1's profile.
            - **Confirm the post shows.**

- [ ] As a user, edits to a post I made propagate to shares of that post. (covered: e2e)
    - As User1:
        - Create a public post with text and a link.
    - As User2:
        - Share User1's post.
    - As User1:
        - Edit the shared post, change the text and the link, and save the edit.
    - As User2:
        - View the share.
            - **Confirm the share updated appropriately.**

- [ ] As a user, I can only edit my own posts. (covered: e2e)
    - As User2:
        - Open the menu on one of User1's posts.
            - **Confirm it doesn't offer "Edit".**
        - Open the menu on one of your own posts.
            - **Confirm it offers "Edit".**

- [ ] As a user, removing the link from my post removes its preview.
    - As User1:
        - Create a post with text and a link.
            - **Confirm the link's preview shows.**
        - Edit the post, delete the link from the text, and click the "X" on
          its preview. Save the edit.
            - **Confirm the post shows no link preview.**
        - Reload the page.
            - **Confirm the post still shows no link preview.**

#### Moderation

- [ ] As a user, I can flag a post moderators approved once it's been edited. (covered: integration)
    - As User3:
        - Flag User1's public post for site moderators.
    - As the site moderator:
        - Approve the post.
    - As User1:
        - Edit the post.
    - As User3:
        - Reload the page, and open the menu on User1's post.
            - **Confirm it no longer says "Approved", and offers the flag again.**
        - Flag the post.
            - **Confirm the flag is accepted.**

- [ ] As a user, editing my post doesn't clear a flag on it, or bring it back once it's removed. (covered: integration)
    - As User3:
        - Flag one of User1's public posts for site moderators.
    - As User1:
        - Edit the post.
    - As the site moderator:
        - **Confirm the post is still in the moderation queue.**
        - Reject the post.
    - As User1:
        - Request to edit the post.
            - **Confirm the post still shows as removed.**

#### Post Edit Drafts

- [ ] As a user, my edit draft of a post with an image is saved across reloads. (covered: e2e)
    - As User1:
        - Edit a post with an image - change text and image.
        - Navigate away from the home feed and back to feed.
            - **Confirm draft remains.**
        - Close the Communities browser window. Reopen and reload.
            - **Confirm draft remains.**
        - Post the draft.
            - **Confirm draft posts correctly.**

- [ ] As a user, my edit draft of a post with an image is cleared when I log out. (covered: e2e)
    - As User1:
        - Edit a post with an image - change text and image.
        - Log out. Log back in.
            - **Confirm draft is gone.**

- [ ] As a user, my edit draft of a post with a link is saved across reloads. (covered: e2e)
    - As User1:
        - Edit a post with a link - change text and link.
        - Navigate away from the home feed and back to feed.
            - **Confirm draft remains.**
        - Close the Communities browser window. Reopen and reload.
            - **Confirm draft remains.**
        - Post the draft.
            - **Confirm draft posts correctly.**

- [ ] As a user, my edit draft of a post with a link is cleared when I log out. (covered: e2e)
    - As User1:
        - Edit a post with a link - change text and link.
        - Log out. Log back in.
            - **Confirm draft is gone.**

#### Permissions

- [ ] As an unauthenticated visitor, I cannot update a post. (covered: integration)
    - As unauthenticated user:
        - Attempt to update any post.
            - **Confirm the request is refused.**

- [ ] As a user, updating a post that doesn't exist is not found. (covered: integration)
    - As User1:
        - Attempt to update a post id that does not exist.
            - **Confirm a not found result.**

#### Immutable and server-only fields

- [ ] As a user, I cannot change immutable fields on my post. (covered: integration)
    - As User1:
        - Attempt to change the `userId` of your post.
            - **Confirm the request is refused.**
        - Attempt to change the `type` of your post.
            - **Confirm the request is refused.**
        - Attempt to set a `groupId` on a feed post.
            - **Confirm the request is refused.**
        - Attempt to change the `sharedPostId`.
            - **Confirm the request is refused.**

- [ ] As a user, I cannot set server-managed fields on my post. (covered: integration)
    - As User1:
        - Attempt to set `siteModerationId`.
            - **Confirm the request is refused.**
        - Attempt to set `groupModerationId`.
            - **Confirm the request is refused.**
        - Attempt to set `activity`.
            - **Confirm the request is refused.**
        - Attempt to set `createdDate`.
            - **Confirm the request is refused.**
        - Attempt to set `updatedDate`.
            - **Confirm the request is refused.**

#### Mutable field validation

- [ ] As a user, invalid content or visibility is rejected on update. (covered: integration)
    - As User1:
        - Attempt to update your post with null content.
            - **Confirm the request is refused.**
        - Attempt to update your post with content that is too long.
            - **Confirm the request is refused.**
        - Attempt to update your post with null visibility.
            - **Confirm the request is refused.**
        - Attempt to update your post with an invalid visibility.
            - **Confirm the request is refused.**

#### Valid updates

- [ ] As a user, I can update the content and visibility of my own feed post. (covered: integration)
    - As User1:
        - Update the content of your own feed post.
            - **Confirm the content is updated.**
        - Update the visibility of your own feed post.
            - **Confirm the visibility is updated.**

### [Permissions](documentation/testing/test-cases/Post/update/permissions.md)
