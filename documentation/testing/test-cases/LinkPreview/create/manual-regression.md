## [Create LinkPreview](documentation/testing/test-cases/LinkPreview/create/manual-regression.md)

Cases covering link previews: the title, description, image and site name
fetched for a link attached to a post.

Previews made automatically from the first link in a post, and YouTube
links, are also covered in
[Create Post](documentation/testing/test-cases/Post/create/).

### [Smoke Test](documentation/testing/test-cases/LinkPreview/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created and has made a PUBLIC feed post.
- [ ] Links are available to: a page with full preview metadata; a second
      such page; a page with no metadata; a page that doesn't exist; and a
      site that refuses automated requests.
- [ ] Sample images are available to upload.

#### Cases

- [ ] As a user, I can remove a link's preview from my draft.
    - As User1:
        - Write a post whose body contains the first link, then the second link.
            - **Confirm a preview of the first link appears.**
        - Remove the preview.
            - **Confirm a preview of the second link appears in its place.**
        - Remove that preview too.
            - **Confirm no preview comes back for either link while editing the draft.**

- [ ] As a user, a page without preview metadata still gets a preview.
    - As User1:
        - Add the link to the page with no metadata.
            - **Confirm a preview appears, showing what it could find, without breaking the post form.**

- [ ] As a user, I'm told when a link can't be previewed.
    - As User1:
        - Use "Add Link" with the link to the page that doesn't exist.
            - **Confirm the app says it couldn't retrieve a preview, and that the link can still go in the post's body.**
        - Write a post whose body contains the link to the site that refuses automated requests.
            - **Confirm no preview appears, and the post can still be published with the link in its body.**

- [ ] As a user, a post that shares another post or has a file doesn't get a preview.
    - As User1:
        - Share User2's post, and add a link to the body.
            - **Confirm no preview is made for the link.**
        - Start a new post, attach an image, and add a link to the body.
            - **Confirm no preview is made for the link.**

- [ ] As a user, a long description is shortened in the preview.
    - As User1:
        - Add a link whose page has a description longer than 300 characters.
            - **Confirm the preview shows its first 300 characters, followed by "...".**
