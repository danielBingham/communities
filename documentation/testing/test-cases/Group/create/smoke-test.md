## [Create Group](documentation/testing/test-cases/Group/create/smoke-test.md)

Cases covering group creation.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created.
- [ ] Sample images are available to upload as group images.

#### Top level Groups

- [ ] As a user, I can create a Public group. (covered: e2e)
    - As User1:
        - Go to Groups -> Create.
        - Upload an image.
        - Crop the image.
        - Enter the name 'Public Group'.
            - **Confirm URL is autopopulated as 'public-group'.**
        - Enter some text in the About field.
        - Choose 'Public' for Visibility.
        - Leave Posting Permissions set to 'Members'.
        - Submit.
            - **Confirm the group is created.**
        - Create a new post in 'Public Group'.
    - As User2:
        - Visit 'Public Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to User1's post.
            - **Confirm the reaction registers.**
        - Comment on User1's post.
            - **Confirm the comment posts.**

#### Subgroups

- [ ] As a user, I can create a Public subgroup of a Public group. (covered: e2e)
    - As User1:
        - Create a Public group called 'Public Group'.
        - Go to 'Public Group' -> Subgroups -> Create Subgroup.
        - Upload an image.
        - Crop the image.
        - Enter the name 'Public -> Public Group'.
            - **Confirm URL is autopopulated as 'public---public-group'.**
        - Enter some text in the About field.
        - Choose 'Public' for Visibility.
        - Leave Posting Permissions set to 'Members'.
        - Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Public -> Public Group'.
    - As User2, a non-member of both groups:
        - Visit 'Public -> Public Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to and comment on User1's post.
            - **Confirm both register.**
    - As User1:
        - Invite User3 to 'Public Group'.
    - As User3:
        - Accept User1's invitation to join 'Public Group'.
        - Visit 'Public -> Public Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to and comment on User1's post.
            - **Confirm both register.**
