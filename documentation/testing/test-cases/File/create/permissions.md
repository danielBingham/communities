## [Create File](documentation/testing/test-cases/File/create/permissions.md)

Cases covering uploading files.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] User2 has created a pending file that hasn't been uploaded to yet.
- [ ] Sample images and videos are available to upload.

#### Files

- [ ] An unauthenticated visitor **cannot** create a file.
- [ ] A user **can** create a file for themselves. (covered: integration)
- [ ] A user **cannot** create a file attributed to another user.

#### Uploads

- [ ] A user **can** upload an image or video to a pending file they created. (covered: integration)
- [ ] A user **cannot** upload to a pending file another user created. (covered: integration)
