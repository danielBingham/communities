## [Update File](documentation/testing/test-cases/File/update/permissions.md)

Cases covering updating files.

### Permissions

#### Pre-requisites

- [ ] User1 has been created and has uploaded an image for a post.
- [ ] User2 has been created.
- [ ] A site moderator has been created.
- [ ] A Private Group, Private Group, has been created, and User3, one of its
      admins, has set its group image.
- [ ] User4 has been created and is another admin of Private Group.
- [ ] User5 has been created and is a moderator of Private Group.
- [ ] User6 has been created and is a member of Private Group.
- [ ] A subgroup of Private Group, Private - Private Group, has been created,
      and one of its admins has set its group image.

#### A user's files

- [ ] An unauthenticated visitor **cannot** update a file.
- [ ] The uploader **can** update their own file.
- [ ] Another user **cannot** update a user's file.
- [ ] A site moderator **cannot** update a user's file.

#### Group images

- [ ] A Group Admin **can** update a group image another admin uploaded.
- [ ] A Group Moderator **cannot** update the group image.
- [ ] A Member **cannot** update the group image.
- [ ] A Parent Group Admin **can** update a subgroup's group image.
- [ ] A site moderator **can** update a group image.
