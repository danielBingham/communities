## [Read File](documentation/testing/test-cases/File/read/permissions.md)

Cases covering viewing and downloading uploaded files, and who is permitted to
reach them.

### Permissions

#### Pre-requisites

- [ ] User1 has been created, has set a profile image, and has made a PUBLIC
      and a PRIVATE feed post with an image.
- [ ] User1 has uploaded an image that isn't used anywhere.
- [ ] User2 has been created and is friends with User1.
- [ ] User3 has been created and is **not** friends with User1.
- [ ] User4 has been created and has been blocked by User1.
- [ ] User5 has been created and has blocked User1.
- [ ] A site moderator has been created.
- [ ] A Private Group and a Hidden Group have been created, each with a
      group image.
- [ ] User6 has been created and is a member of the Hidden Group.
- [ ] User7 has been created and has been banned from the Private Group.
- [ ] A post with a link preview image exists.

Thumbnails and other versions of a file follow the file they were made from.

#### Unused files

- [ ] An unauthenticated visitor **cannot** view a file.
- [ ] The uploader **can** view their own unused file.
- [ ] Another user **cannot** view a user's unused file.
- [ ] A site moderator **can** view a user's unused file.

#### Post images

- [ ] A stranger **can** view an image on a PUBLIC post.
- [ ] A confirmed friend **can** view an image on a PRIVATE post.
- [ ] A stranger **cannot** view an image on a PRIVATE post.
- [ ] A user blocked by the post's author **cannot** view an image on their PUBLIC post.
- [ ] A user who has blocked the post's author **cannot** view an image on their PUBLIC post.
- [ ] A site moderator **can** view an image on another user's PRIVATE post.

- [ ] A stranger **cannot** view any resized version, or the poster image, of an image or video on a PRIVATE post.

#### Profile images

- [ ] A stranger **can** view a user's profile image.
- [ ] A user blocked by the profile's owner **cannot** view their profile image.
- [ ] A user who has blocked the profile's owner **cannot** view their profile image.
- [ ] A site moderator **can** view the profile image of a user who has blocked them.

#### Group images

- [ ] A non-member **can** view the group image of a Private Group.
- [ ] A non-member **cannot** view the group image of a Hidden Group.
- [ ] A member **can** view the group image of their Hidden Group.
- [ ] A banned member **cannot** view the group image of the group they were banned from.
- [ ] A site moderator **can** view the group image of a Hidden Group.

#### Link preview images

- [ ] Any user **can** view a link preview image.
