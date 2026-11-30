## [Read Job](documentation/testing/test-cases/Job/read/full-regression.md)

Cases covering the status of the background jobs that process uploads: image
resizing and video processing.

The files themselves are covered in
[Create File](documentation/testing/test-cases/File/create/).

### [Manual Regression](documentation/testing/test-cases/Job/read/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] User1 has uploaded a video, which started a processing job.
- [ ] A site moderator and a site admin have been created.

#### Cases

- [ ] As an unauthenticated visitor, I cannot read a job.
    - As an unauthenticated visitor:
        - Request User1's job.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, I can read the jobs I started.
    - As User1:
        - Request the job.
            - **Confirm its progress is returned.**

- [ ] As a user, I cannot read another user's job.
    - As User2:
        - Request User1's job.
            - **Confirm the request is refused as not authorized.**

- [ ] As a user, a job that doesn't exist is not found.
    - As User1:
        - Request a job id that doesn't exist.
            - **Confirm a not found result.**

- [ ] As a user, only file processing jobs can be read.
    - As User1:
        - Request a job from the notification queue.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/Job/read/permissions.md)
