## [Create Post](documentation/testing/test-cases/Post/create/smoke-test.md)

Cases covering making posts in all their forms and with all their attachments.

The cases' links go to two posts on the Communities News page, which
reliably generate previews:

- `https://communities.social/about/news/9-29-2026-protocols-arent-the-answer`
- `https://communities.social/about/news/9-30-2026-social-solutions-for-enshittification`

The sample media are in `web-application/test/lib/fixtures/assets`.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created and has friends who can be mentioned.
- [ ] Sample images and videos are available to upload.

#### Cases

- [ ] As a user, I should be able to make a post. (covered: e2e)
    - As User1:
        - Go to the Feed page.
        - Click on the "Create post" form at the top of the feed.
        - Enter text into the text field.
        - Click "post"
            - **Confirm post is created and navigated back to feed.**

- [ ] As a user, I should get a preview generated for the first link added in the post body. (covered: e2e)
    - As User1:
        - Go to the Feed page.
        - Click on the "Create post" form at the top of the feed.
        - Enter text into the text field.
        - Enter a link into the text field.
            - **Confirm a preview is generated from the link.**
            - **Confirm "Add Image" and "Add Video" are no longer offered after the link preview generates.**
        - Click the "X" in the upper right of the preview to remove it.
            - **Confirm preview removes.**
            - **Confirm "Add Image" and "Add Video" are offered again.**
        - Add a new link to the post.
            - **Confirm preview generates for the new link.**
        - Click "post"
            - **Confirm post is created and preview renders.**
            - **Confirm clicking the preview opens the link in a new tab.**

- [ ] As a user, I should be able to make a post and attach one or more images. (covered: e2e)
    - As User1:
        - Go to the Feed page.
        - Click on the "Create post" form at the top of the feed.
        - Click "Add Image".
        - Select an image and click "ok".
            - **Confirm image is uploaded to post and processed before being shown.**
        - Click "Add Image".
        - Select two images and click "ok".
            - **Confirm images are both uploaded to the post and processed before being shown.**
        - Click "post".
            - **Confirm post shows on feed with a gallery with all three images, in the order they were added.**

- [ ] As a user, I should be able to attach a video to a post. (covered: e2e)
    - As User1:
        - Go to the Feed page.
        - Click on the "Create post" form at the top of the feed.
        - Click "Add Video".
        - Select a video and click "ok".
            - **Confirm video is attached to the post, processed, and then displayed in a player.**
        - Play the video.
            - **Confirm the video plays.**
        - Click "post".
            - **Confirm post shows on feed and the video renders and plays.**

- [ ] As a user, I should be able to mention my friends in a post. (covered: e2e)
    - As User1:
        - Go to the Feed page.
        - Click on the "Create post" form at the top of the feed.
        - Type some text in the text box.
        - Type '@' to start a mention and start typing a friends name.
            - **Confirm the friend suggestion list shows appropriate suggestions.**
        - Select a suggestion and hit 'enter'.
            - **Confirm the suggestion is completed.**
        - Type '@' to start a mention and start typing a friend's username.
            - **Confirm the suggestion list shows appropriate suggestions.**
        - Finish typing the friend's username without making a selection.
            - **Confirm suggestion list closes on completion.**
        - Click "post".
            - **Confirm the post is created with the mentions rendered as links.**
