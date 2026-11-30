## [Create File](documentation/testing/test-cases/File/create/full-regression.md)

Cases covering uploading files.

### [Manual Regression](documentation/testing/test-cases/File/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images and videos are available to upload.

The file endpoints are not yet covered by the Integration suite, so these
cases are run by hand.

#### Processing

- [ ] As a user, an uploaded image is resized into the sizes the app shows.
    - As User1:
        - Attach an image wider than 650 pixels to a post, and post it.
        - Once it has finished processing, request the image's file.
            - **Confirm its variants are 30, 200, 325, 450 and 650 pixels wide.**
            - **Confirm each variant can be requested and loads.**

- [ ] As a user, an uploaded video is processed and gets a poster image.
    - As User1:
        - Attach a video to a post, and post it.
        - Once it has finished processing, view the post.
            - **Confirm the video shows its poster image before it plays, and plays.**

#### Attaching

- [ ] As a user, a file can only be attached to one post.
    - As User1:
        - Make a post with an image.
        - Request to make a second post attaching the same image file.
            - **Confirm the request is refused, saying you may not attach files that are already in use.**

### [Permissions](documentation/testing/test-cases/File/create/permissions.md)
