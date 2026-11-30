## [Create Group](documentation/testing/test-cases/Group/create/manual-regression.md)

Cases covering group creation.

### [Smoke Test](documentation/testing/test-cases/Group/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] Sample images are available to upload as group images, including one
      that does not have a 1:1 aspect ratio.

#### Cases

- [ ] As a user, the create group form behaves correctly.
    - As User1:
        - Go to Groups -> Create.
        - Enter a name containing spaces and punctuation.
            - **Confirm the URL field autopopulates with a slugified version of the name.**
        - Edit the URL field by hand, then change the name again.
            - **Confirm the hand-edited URL is not overwritten.**
        - Upload an image that does not have a 1:1 aspect ratio.
            - **Confirm the crop tool is offered.**
        - Drag the crop box to an appropriate crop and submit.
            - **Confirm the group image is cropped to the chosen crop box.**

- [ ] As a user, I cannot create a group with a URL that is already taken.
    - As User1:
        - Create a group with the name 'Public Group'.
        - Go to Groups -> Create and enter the name 'Public Group' again.
        - Submit.
            - **Confirm a validation error is shown on the URL field.**
