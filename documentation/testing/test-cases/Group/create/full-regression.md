## [Create Group](documentation/testing/test-cases/Group/create/full-regression.md)

Cases covering group creation.

### [Smoke Test](documentation/testing/test-cases/Group/create/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created.
- [ ] A Public, a Private, a Hidden and a Private-Open parent group have each
      been created with User1 as their creating admin.
- [ ] User4 has been added as a second admin, User5 as a moderator and User6
      as a plain member of each parent group.
- [ ] User7 has been created and is a non-member of every parent group.
- [ ] Sample images are available to upload as group images, including one
      that does not have a 1:1 aspect ratio.

#### The Group Form

- [ ] As a user, the create group form behaves correctly. (covered: e2e)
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

- [ ] As a user, I can't create a group until its image has finished uploading and processing. (partially covered: integration)
    - The requests through the API are covered, but not the form.
    - As User1:
        - Go to Groups -> Create, slow down your network connection, and upload an image.
            - **Confirm the form can't be submitted until the image is shown.**
    - As User1, through the API:
        - Create a file, and request to create a group with it as its image
          before uploading to it, and while what you uploaded is processing.
            - **Confirm each request is refused with a 400.**
        - Request it again once the file is ready.
            - **Confirm the group is created with the image.**

- [ ] As a user, I cannot create a group with a URL that is already taken. (covered: e2e)
    - As User1:
        - Create a group with the name 'Public Group'.
        - Go to Groups -> Create and enter the name 'Public Group' again.
        - Submit.
            - **Confirm the form says a group with that URL already exists, and stays open.**

#### Basics

- [ ] As an unauthenticated visitor, I cannot create a group. (covered: integration)
    - As unauthenticated user:
        - Attempt to create a group.
            - **Confirm the request is refused.**

- [ ] As a user, creating a group makes me its admin and subscribes me to it. (covered: integration)
    - As User1:
        - Create a group.
            - **Confirm you are an admin member of the new group.**
            - **Confirm you are subscribed to the new group.**

#### Top level Groups

- [ ] As a user, I can create a Public group. (covered: e2e, integration)
    - As User1:
        - Go to Groups -> Create.
        - Upload an image, crop it, enter the name 'Public Group'.
            - **Confirm URL is autopopulated as 'public-group'.**
        - Enter some text in the About field.
        - Choose 'Public' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the group is created.**
        - Create a new post in 'Public Group'.
    - As User2:
        - Visit 'Public Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to and comment on User1's post.
            - **Confirm both register.**

- [ ] As a user, I can create a Private group. (covered: integration)
    - As User1:
        - Go to Groups -> Create.
        - Upload an image, crop it, enter the name 'Private Group'.
            - **Confirm URL is autopopulated as 'private-group'.**
        - Enter some text in the About field.
        - Choose 'Private' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the group is created.**
        - Create a new post in 'Private Group'.
    - As User2:
        - Visit 'Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

- [ ] As a user, I can create a Hidden group. (covered: integration)
    - As User1:
        - Go to Groups -> Create.
        - Upload an image, crop it, enter the name 'Hidden Group'.
            - **Confirm URL is autopopulated as 'hidden-group'.**
        - Enter some text in the About field.
        - Choose 'Hidden' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the group is created.**
        - Create a new post in 'Hidden Group'.
    - As User2:
        - Visit 'Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

#### Subgroups of Public Groups

- [ ] As a user, I can create a Public subgroup of a Public group. (covered: e2e, integration)
    - As User1:
        - Create a Public group called 'Public Group'.
        - Go to 'Public Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Public -> Public Group'.
            - **Confirm URL is autopopulated as 'public---public-group'.**
        - Enter some text in the About field.
        - Choose 'Public' for Visibility, leave Posting Permissions set to 'Members', and Submit.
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
        - Accept the invitation, then visit 'Public -> Public Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - React to and comment on User1's post.
            - **Confirm both register.**

- [ ] As a user, I can create a Private subgroup of a Public group. (covered: integration)
    - As User1:
        - Create a Public group called 'Public Group'.
        - Go to 'Public Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Public -> Private Group'.
            - **Confirm URL is autopopulated as 'public---private-group'.**
        - Enter some text in the About field.
        - Choose 'Private' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Public -> Private Group'.
    - As User2, a non-member of both groups:
        - Visit 'Public -> Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Public Group'.
    - As User3:
        - Accept the invitation, then visit 'Public -> Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

- [ ] As a user, I can create a Hidden subgroup of a Public group. (covered: integration)
    - As User1:
        - Create a Public group called 'Public Group'.
        - Go to 'Public Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Public -> Hidden Group'.
            - **Confirm URL is autopopulated as 'public---hidden-group'.**
        - Enter some text in the About field.
        - Choose 'Hidden' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Public -> Hidden Group'.
    - As User2, a non-member of both groups:
        - Visit 'Public -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Public Group'.
    - As User3:
        - Accept the invitation, then visit 'Public -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

#### Subgroups of Private Groups

- [ ] As a user, I can create an Open subgroup of a Private group. (covered: integration)
    - As User1:
        - Create a Private group called 'Private Group'.
        - Go to 'Private Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Private -> Open Group'.
            - **Confirm URL is autopopulated as 'private---open-group'.**
        - Enter some text in the About field.
        - Choose 'Open to Group Members' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Private -> Open Group'.
    - As User2, a non-member of both groups:
        - Visit 'Private -> Open Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Private Group'.
    - As User3:
        - Accept the invitation, then visit 'Private -> Open Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to and comment on User1's post.
            - **Confirm both register.**

- [ ] As a user, I can create a Private subgroup of a Private group. (covered: integration)
    - As User1:
        - Create a Private group called 'Private Group'.
        - Go to 'Private Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Private -> Private Group'.
            - **Confirm URL is autopopulated as 'private---private-group'.**
        - Enter some text in the About field.
        - Choose 'Private' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Private -> Private Group'.
    - As User2, a non-member of both groups:
        - Visit 'Private -> Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Private Group'.
    - As User3:
        - Accept the invitation, then visit 'Private -> Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

- [ ] As a user, I can create a Hidden subgroup of a Private group. (covered: integration)
    - As User1:
        - Create a Private group called 'Private Group'.
        - Go to 'Private Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Private -> Hidden Group'.
            - **Confirm URL is autopopulated as 'private---hidden-group'.**
        - Enter some text in the About field.
        - Choose 'Hidden' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Private -> Hidden Group'.
    - As User2, a non-member of both groups:
        - Visit 'Private -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Private Group'.
    - As User3:
        - Accept the invitation, then visit 'Private -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

#### Subgroups of Hidden Groups

- [ ] As a user, I can create an Open subgroup of a Hidden group. (covered: integration)
    - As User1:
        - Create a Hidden group called 'Hidden Group'.
        - Go to 'Hidden Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Hidden -> Open Group'.
            - **Confirm URL is autopopulated as 'hidden---open-group'.**
        - Enter some text in the About field.
        - Choose 'Open to Group Members' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Hidden -> Open Group'.
    - As User2, a non-member of both groups:
        - Visit 'Hidden -> Open Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Hidden Group'.
    - As User3:
        - Accept the invitation, then visit 'Hidden -> Open Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is visible.**
            - **Confirm members are visible and User1 is listed as Admin.**
        - Click on User1's post permalink.
            - **Confirm visible on post view.**
        - React to and comment on User1's post.
            - **Confirm both register.**

- [ ] As a user, I can create a Private subgroup of a Hidden group. (covered: integration)
    - As User1:
        - Create a Hidden group called 'Hidden Group'.
        - Go to 'Hidden Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Hidden -> Private Group'.
            - **Confirm URL is autopopulated as 'hidden---private-group'.**
        - Enter some text in the About field.
        - Choose 'Private' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Hidden -> Private Group'.
    - As User2:
        - Visit 'Hidden -> Private Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Hidden Group'.
    - As User3:
        - Accept the invitation, then visit 'Hidden -> Private Group'.
            - **Confirm group is visible.**
            - **Confirm User1's post is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

- [ ] As a user, I can create a Hidden subgroup of a Hidden group. (covered: integration)
    - As User1:
        - Create a Hidden group called 'Hidden Group'.
        - Go to 'Hidden Group' -> Subgroups -> Create Subgroup.
        - Upload an image, crop it, enter the name 'Hidden -> Hidden Group'.
            - **Confirm URL is autopopulated as 'hidden---hidden-group'.**
        - Enter some text in the About field.
        - Choose 'Hidden' for Visibility, leave Posting Permissions set to 'Members', and Submit.
            - **Confirm the subgroup is created.**
        - Create a new post in 'Hidden -> Hidden Group'.
    - As User2:
        - Visit 'Hidden -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**
    - As User1:
        - Invite User3 to 'Hidden Group'.
    - As User3:
        - Accept the invitation, then visit 'Hidden -> Hidden Group'.
            - **Confirm group is *not* visible.**
            - **Confirm members are *not* visible.**
        - Attempt to visit User1's post using the permalink.
            - **Confirm the post is *not* visible.**

#### Field validation

- [ ] As a user, a new group's title is validated. (covered: integration)
    - As User1:
        - Create a group with no title, then with a null title, an empty
          title, a non-string title and a title of 512 characters.
            - **Confirm each is refused.**

- [ ] As a user, a new group's URL is validated. (covered: integration)
    - As User1:
        - Create a group with no URL, then with a null URL, an empty URL and
          a non-string URL.
            - **Confirm each is refused.**
        - Create a group whose URL has characters other than letters,
          numbers, '-' and '_', then one that doesn't start with a letter,
          then one of 512 characters.
            - **Confirm each is refused.**
        - Create a group with the URL of an existing group, then with the
          same URL in different capitals.
            - **Confirm each is refused.**
        - Create a group with the URL `  New-Group  `.
            - **Confirm the group is created with the URL `new-group`.**

### [Permissions](documentation/testing/test-cases/Group/create/permissions.md)
