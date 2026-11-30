## [Create LinkPreview](documentation/testing/test-cases/LinkPreview/create/permissions.md)

Cases covering link previews: the title, description, image and site name
fetched for a link attached to a post.

Previews made automatically from the first link in a post, and YouTube
links, are also covered in
[Create Post](documentation/testing/test-cases/Post/create/).

### Permissions

#### Pre-requisites

- [ ] User1 has been created.

#### Link previews

- [ ] An unauthenticated visitor **cannot** create a link preview.
- [ ] A user **can** create a link preview for a public web page.
- [ ] A user **cannot** create a link preview for a private or internal address.
