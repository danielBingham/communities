## [Create File](documentation/testing/test-cases/File/create/full-regression.md)

Cases covering uploading files.

### [Manual Regression](documentation/testing/test-cases/File/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images and videos are available to upload.

The Integration suite only covers creating files and uploading to them, so the
cases that aren't marked as covered are run by hand.

#### Uploading

- [ ] As a user, I can only upload to a file once. (covered: integration)
    - As User1, through the API:
        - Create a file and upload an image to it.
            - **Confirm the upload is accepted.**
        - Upload another image to the same file, while the first is processing
          and once it's ready.
            - **Confirm each upload is refused with a 409, and the file still shows the first image.**
        - Do the same with a video.
            - **Confirm the same.**

- [ ] As a user, I can't upload again to a file that failed to process, but I can remove it and upload a new one. (covered: integration)
    - As User1, through the API:
        - Create a file and upload a corrupted image to it.
        - Once it has failed to process, upload an image to the same file.
            - **Confirm the upload is refused with a 409.**
        - Delete the file, create a new one, and upload the image to that.
            - **Confirm the upload is accepted.**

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
