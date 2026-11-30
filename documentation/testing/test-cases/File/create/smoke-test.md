## [Create File](documentation/testing/test-cases/File/create/smoke-test.md)

Cases covering uploading files.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images and videos are available to upload.

#### Post

- [ ] As a user, I can upload images and videos to a post.
    - As User1:
        - Upload an image to a post.
            - **Confirm the image uploads and is processed before being shown.**
        - Upload several images to a post.
            - **Confirm all the images upload and are processed before being shown.**
        - Upload a video to a post.
            - **Confirm the video uploads and is processed before being shown.**
        - Upload several videos to a post.
            - **Confirm all the videos upload and are processed before being shown.**
        - Upload both videos and images to a post.
            - **Confirm all the items upload and are processed before being shown.**

#### User Profile

- [ ] As a user, I can upload an image to a user profile.
    - As User1:
        - Select "Edit Profile" from the User Menu and upload an image.
            - **Confirm the image uploads and is shown.**
