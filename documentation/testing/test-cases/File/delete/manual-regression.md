## [Delete File](documentation/testing/test-cases/File/delete/manual-regression.md)

Cases covering deleting files.

### [Smoke Test](documentation/testing/test-cases/File/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has a profile image set.
- [ ] A group has been created with User1 as an admin and a group image set.

#### Group Profile

- [ ] As a user, I can remove a group's profile image.
    - As User1:
        - Edit the group profile and click "Remove Image".
            - **Confirm the image is removed from the form.**
        - Submit the form.
            - **Confirm the group falls back to the default image everywhere it is shown.**

#### User Profile

- [ ] As a user, I can remove my profile image.
    - As User1:
        - Select "Edit Profile" from the User Menu and click "Remove Image".
            - **Confirm the image is removed from the form.**
        - Submit the form.
            - **Confirm you fall back to the default avatar everywhere you are shown.**
