## [Read Job](documentation/testing/test-cases/Job/read/smoke-test.md)

Cases covering the status of the background jobs that process uploads: image
resizing and video processing.

The files themselves are covered in
[Create File](documentation/testing/test-cases/File/create/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample videos are available to upload.

#### Cases

- [ ] As a user, I can see a video's progress while it uploads and processes.
    - As User1:
        - Start a post and attach a video.
            - **Confirm the app says the upload is under way and not to navigate away.**
            - **Confirm a progress bar shows the video processing once the upload finishes.**
            - **Confirm the video shows in the draft once processing is complete.**
