## [Create LinkPreview](documentation/testing/test-cases/LinkPreview/create/smoke-test.md)

Cases covering link previews: the title, description, image and site name
fetched for a link attached to a post.

Previews made automatically from the first link in a post, and YouTube
links, are also covered in
[Create Post](documentation/testing/test-cases/Post/create/).

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A link to a page with a title, description and image is available.

#### Cases

- [ ] As a user, I can attach a link to a post and see its preview.
    - As User1:
        - Start a post and choose to add a link.
        - Enter the link and choose "Add Link".
            - **Confirm a preview shows the page's site name, title, description and image.**
        - Publish the post.
            - **Confirm the post shows the preview.**
