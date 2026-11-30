## [Read Job](documentation/testing/test-cases/Job/read/manual-regression.md)

Cases covering the status of the background jobs that process uploads: image
resizing and video processing.

The files themselves are covered in
[Create File](documentation/testing/test-cases/File/create/).

### [Smoke Test](documentation/testing/test-cases/Job/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images are available to upload.
- [ ] A video file that's corrupted, so it can't be processed, is available to upload.

#### Cases

- [ ] As a user, I can see my profile image being processed.
    - As User1:
        - Upload a new profile image.
            - **Confirm the app shows it processing, then shows the new image.**

- [ ] As a user, I'm told when a file can't be processed.
    - As User1:
        - Attach the corrupted video to a post draft.
            - **Confirm, once its retries run out, the app says the file failed to process, instead of showing progress forever.**
            - **Confirm the failed file can be removed from the draft.**
