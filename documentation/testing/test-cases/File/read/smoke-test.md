## [Read File](documentation/testing/test-cases/File/read/smoke-test.md)

Cases covering viewing and downloading uploaded files, and who is permitted to
reach them.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and is friends with User1.
- [ ] Sample images and videos are available to upload.

#### Post

- [ ] As a user, I can view the images and videos attached to a post I can see.
    - As User1:
        - Create a public post with an image and a video.
    - As User2:
        - View User1's post.
            - **Confirm the image renders.**
            - **Confirm the video renders and plays.**
        - Click the image to open it full size.
            - **Confirm the full size image loads.**
