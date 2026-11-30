## [Create Post](documentation/testing/test-cases/Post/create/permissions.md)

Cases covering making posts in all their forms and with all their attachments.

The cases' links go to two posts on the Communities News page, which
reliably generate previews:

- `https://communities.social/about/news/9-29-2026-protocols-arent-the-answer`
- `https://communities.social/about/news/9-30-2026-social-solutions-for-enshittification`

The sample media are in `web-application/test/lib/fixtures/assets`.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User1 has uploaded an image, and User2 has uploaded another.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.

Posting into a group is covered in
[Create GroupPost](documentation/testing/test-cases/GroupPost/create/permissions.md).

#### Feed posts

- [ ] An unauthenticated visitor **cannot** create a post. (covered: integration)
- [ ] A user **can** create a PUBLIC feed post for themselves. (covered: integration)
- [ ] A user **can** create a PRIVATE feed post for themselves. (covered: integration)
- [ ] A user **cannot** create a post attributed to another user. (covered: integration)

#### Attachments

- [ ] A user **can** attach an image they uploaded.
- [ ] A user **cannot** attach an image another user uploaded.

#### Shared posts

- [ ] A user **can** share another user's PUBLIC post. (covered: integration)
- [ ] A user **cannot** share another user's PRIVATE post. (covered: integration)
- [ ] A confirmed friend **cannot** share a PRIVATE post.
- [ ] A user blocked by a post's author **cannot** share their PUBLIC post.

#### Announcement and info posts

- [ ] A user **cannot** create an announcement post. (covered: integration)
- [ ] A user **cannot** create an info post. (covered: integration)
- [ ] A site moderator **cannot** create an announcement post.
- [ ] A site moderator **cannot** create an info post.
- [ ] A site admin **can** create an announcement post.
- [ ] A site admin **can** create an info post.
