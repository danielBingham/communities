## [Update File](documentation/testing/test-cases/File/update/manual-regression.md)

Cases covering updating files.

### [Smoke Test](documentation/testing/test-cases/File/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has a profile image set.
- [ ] A group has been created with User1 as an admin and a group image set.
- [ ] Sample images are available to upload.
- [ ] User2 has been created and is another admin of the group.

#### Post

- [ ] As a user, I can reorder files on a post.
    - As User1:
        - Create a post with several images.
        - Drag the images into a different order.
            - **Confirm the images reposition as dragged.**
        - Post the post.
            - **Confirm the gallery renders in the new order.**

- [ ] As a user, I can add new files to a post.
    - As User1:
        - Create a post with an image.
        - Edit the post and add a second image.
        - Save the edit.
            - **Confirm both images render on the post.**

#### Group Profile

- [ ] As a user, I can replace a group's profile image.
    - As User1:
        - Edit the group profile and upload a new image over the existing one.
        - Submit the form.
            - **Confirm the new image replaces the old one everywhere the group is shown.**

- [ ] As a group admin, I can replace a group image another admin uploaded.
    - As User2:
        - Edit the group profile and upload a new image over User1's.
        - Submit the form.
            - **Confirm the new image replaces the old one everywhere the group is shown.**

#### User Profile

- [ ] As a user, I can replace my profile image.
    - As User1:
        - Select "Edit Profile" from the User Menu and upload a new image over the existing one.
        - Submit the form.
            - **Confirm the new image replaces the old one everywhere you are shown.**
