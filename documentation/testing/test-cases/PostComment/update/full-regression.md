## [Update PostComment](documentation/testing/test-cases/PostComment/update/full-regression.md)

Cases covering editing comments on posts.

### [Smoke Test](documentation/testing/test-cases/PostComment/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has created a public post.
- [ ] User2 has been created.
- [ ] User3 has been created and is friends with User2.
- [ ] A site moderator has been created.
- [ ] A Public Group has been created by User1, with a post in it, and User2 has joined it.

#### Cases

- [ ] As a user, I can cancel edits on my comments. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Edit the comment.
        - Write some edit text.
        - Cancel the edit.
            - **Confirm comment shows original text.**

- [ ] As a user, I'm asked before my edits to a comment are discarded. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Edit the comment, and click "Cancel" without changing anything.
            - **Confirm the edit closes without asking.**
        - Edit the comment, change its text, and click "Cancel".
            - **Confirm you're asked whether to discard your edits.**
        - Click "Keep Editing".
            - **Confirm the edit still has the changed text.**
        - Click "Cancel", then "Discard Edits".
            - **Confirm the comment shows its original text.**

- [ ] As a user, I can edit a comment I opened by its link, after it was flagged. (covered: e2e)
    - As User2:
        - Comment on User1's post in Public Group.
        - Copy the link to your comment, and paste it into the browser's address bar.
            - **Confirm the post shows, with your comment highlighted.**
    - As User1:
        - Flag User2's comment for group moderators.
    - As User2:
        - Without reloading the page, edit your comment.
            - **Confirm the page still shows, with your comment as you edited it.**

- [ ] A user **cannot** edit another user's comment. (covered: e2e, integration)
    - As User2:
        - Comment on User1's post.
    - As User1:
        - Check the dots menu for User2's comment.
            - **Confirm "edit" is not shown.**
    - As User2:
        - Check the dots menu for User2's comment.
            - **Confirm "edit" is shown.**

#### Mentions

- [ ] As a user, I am not notified again when a comment mentioning me is edited. (covered: e2e, integration)
    - As User2:
        - Comment on User1's post and mention User3.
    - As User3:
        - **Confirm mention notification received.**
    - As User2:
        - Edit the comment.
    - As User3:
        - **Confirm not notified again.**

- [ ] As a user, I am notified when I am newly mentioned during a comment edit. (covered: e2e, integration)
    - NOTE: This case covers a current bug: editing a comment doesn't send
      any notifications. Its tests run as to-dos, which report their results
      without failing the run, until the bug is fixed.
    - As User2:
        - Comment on User1's post.
        - Edit the comment and add a mention of User3.
    - As User3:
        - **Confirm notification received.**

#### Drafts

- [ ] As a user, my comment edit drafts are saved. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Edit the comment.
        - Write some new text.
        - Reload the browser.
            - **Confirm new text remains.**
        - Navigate away from the page and back.
            - **Confirm new text remains.**
    - As User1:
        - View the comment.
            - **Confirm new text is absent.**
    - As User2:
        - Post the comment.
            - **Confirm edit shows up properly.**

- [ ] As a user, my comment edit drafts are deleted when I log out. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Edit the comment.
        - Write some new text.
        - Log out and log back in.
            - **Confirm text is gone.**

- [ ] As a user, I can cancel a comment edit and the draft is deleted. (covered: e2e)
    - As User2:
        - Comment on User1's post.
        - Edit the comment.
        - Write some new text.
        - Reload the browser.
            - **Confirm text remains.**
        - Cancel the edit.
            - **Confirm previous text is restored.**

#### Validation

- [ ] As a user, an edited comment still needs content, within 5,000 characters. (covered: integration)
    - As User2:
        - Comment on User1's post.
        - Request to edit your comment with its content set to null.
            - **Confirm the request is refused because content is required.**
        - Request to edit your comment with more than 5,000 characters.
            - **Confirm the request is refused as invalid, and the comment is unchanged.**

- [ ] As a user, I can't move a comment, or change its author, moderation or dates. (covered: integration)
    - As User2:
        - Comment on User1's post.
        - Request to edit your comment with a different `postId`, then a
          different `userId`.
            - **Confirm each request is refused, and the comment is unchanged.**
        - Request to edit your comment with a `siteModerationId`, a
          `groupModerationId`, a `createdDate` or an `updatedDate`, one at a
          time.
            - **Confirm each request is refused, saying the field may not be set.**

#### Moderation

- [ ] As a user, I can flag a comment moderators approved once it's been edited. (covered: integration)
    - As User2:
        - Comment on User1's post.
    - As User1:
        - Flag User2's comment for site moderators.
    - As the site moderator:
        - Approve the comment.
    - As User2:
        - Edit the comment.
    - As User1:
        - Reload the page, and open the menu on User2's comment.
            - **Confirm it no longer says "Approved", and offers the flag again.**
        - Flag the comment.
            - **Confirm the flag is accepted.**

- [ ] As a user, editing my comment doesn't clear a flag on it, or bring it back once it's removed. (covered: integration)
    - As User1:
        - Flag one of User2's comments for site moderators.
    - As User2:
        - Edit the comment.
    - As the site moderator:
        - **Confirm the comment is still in the moderation queue.**
        - Reject the comment.
    - As User2:
        - Request to edit the comment.
            - **Confirm the comment still shows as removed.**

### [Permissions](documentation/testing/test-cases/PostComment/update/permissions.md)
