## [Read LinkPreview](documentation/testing/test-cases/LinkPreview/read/full-regression.md)

Cases covering viewing a link preview on a post.

### [Smoke Test](documentation/testing/test-cases/LinkPreview/read/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created and has made a PUBLIC feed post with a link preview.

#### Cases

- [ ] As an unauthenticated visitor, I cannot read a link preview.
    - As an unauthenticated visitor:
        - Request the preview on User1's post by its id.
            - **Confirm the request is refused as unauthenticated.**

- [ ] As a user, a link preview that doesn't exist is not found.
    - As User1:
        - Request a link preview id that doesn't exist.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/LinkPreview/read/permissions.md)
