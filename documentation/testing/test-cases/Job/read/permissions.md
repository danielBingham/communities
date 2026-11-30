## [Read Job](documentation/testing/test-cases/Job/read/permissions.md)

Cases covering the status of the background jobs that process uploads: image
resizing and video processing.

The files themselves are covered in
[Create File](documentation/testing/test-cases/File/create/).

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] User1 has uploaded a video, which started a processing job.
- [ ] A site moderator and a site admin have been created.

#### File processing jobs

- [ ] An unauthenticated visitor **cannot** read a job.
- [ ] A user **can** read a job they started.
- [ ] A user **cannot** read another user's job.
- [ ] A site moderator **cannot** read another user's job.
- [ ] A site admin **can** read any user's job.
