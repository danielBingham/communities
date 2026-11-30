## [Create LinkPreview](documentation/testing/test-cases/LinkPreview/create/full-regression.md)

Cases covering link previews: the title, description, image and site name
fetched for a link attached to a post.

Previews made automatically from the first link in a post, and YouTube
links, are also covered in
[Create Post](documentation/testing/test-cases/Post/create/).

### [Manual Regression](documentation/testing/test-cases/LinkPreview/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] A link to a page with full preview metadata is available.

#### Cases

- [ ] As an unauthenticated visitor, I cannot create a link preview.
    - As an unauthenticated visitor:
        - Request a preview of the link.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, a link that's been previewed before reuses its preview.
    - As User1:
        - Request a preview of the link, then request it again.
            - **Confirm both requests return the same preview.**

- [ ] As a user, links to private or internal addresses aren't fetched.
    - As User1:
        - Request previews of `http://localhost`, `http://127.0.0.1`, a private network address such as `http://10.0.0.1`, and the cloud metadata address `http://169.254.169.254`.
            - **Confirm each is refused as not found, and nothing is fetched from those addresses.**

- [ ] As a user, a page that doesn't exist or refuses us has no preview.
    - As User1:
        - Request a preview of a page that answers 404, then of one that answers 403.
            - **Confirm each is refused as not found.**

### [Permissions](documentation/testing/test-cases/LinkPreview/create/permissions.md)
