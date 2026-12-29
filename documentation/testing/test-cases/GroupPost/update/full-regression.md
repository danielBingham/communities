## [Update GroupPost](documentation/testing/test-cases/GroupPost/update/full-regression.md)

Cases covering GroupPost updating.  Who can edit the posts in a group?

The composition of an edit (text, images, links, drafts) is covered in
[Update Post](documentation/testing/test-cases/Post/update/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/update/smoke-test.md)

### Full Regression

#### Pre-requisites

- [ ] An Open group and a Private group have each been created, containing
      posts made by User3.
- [ ] User1 has been added as an admin and User2 as a plain member of each group.
- [ ] User7 has been created and is a non-member of both groups.
- [ ] User9 has posts in the Open group and has since been banned from it.
- [ ] A subgroup has been created containing a post by User3, with a parent
      member who can view it and a non-member who cannot.
- [ ] A site moderator has been created.
- [ ] A Public Group, Public Group, has been created with User3 as a member.
- [ ] A Private Group that requires approval to post, Approval Group, has been
      created with User1 as an admin, and User2 and User3 as members.

#### Cases

- [ ] As a post author, editing a group post does not change which group it belongs to. (covered: e2e)
    - As User3:
        - Create a post in Public Group and edit it.
            - **Confirm the post remains attributed to Public Group.**
            - **Confirm no control is offered to move it to another group.**

#### Basics

- [ ] As an unauthenticated visitor, I cannot update a group post. (covered: integration)
    - As unauthenticated user:
        - Attempt to update a post in Public Group.
            - **Confirm the request is refused.**

#### Group post visibility consistency

- [ ] As an author, I cannot change a group post's visibility away from its group's. (covered: integration)
    - As User3:
        - Attempt to change an OPEN-group post to private visibility.
            - **Confirm the request is refused.**
        - Attempt to change a PRIVATE-group post to public visibility.
            - **Confirm the request is refused.**

#### Valid updates

- [ ] As an author, I can update the content of my own group post. (covered: integration)
    - As User3:
        - Update the content of your own group post.
            - **Confirm the content is updated.**

#### Moderation

- [ ] As a member, I can flag a post the group's moderators approved once it's been edited. (covered: integration)
    - As User2:
        - Flag User3's post in the Private group for the group's moderators.
    - As User1:
        - Approve the post.
    - As User3:
        - Edit the post.
    - As User2:
        - Reload the page, and open the menu on User3's post.
            - **Confirm it no longer says "Approved", and offers the flag again.**
        - Flag the post.
            - **Confirm the flag is accepted.**

- [ ] As an author, editing a post in a group that requires approval doesn't change whether it's shown. (covered: integration)
    - As User3:
        - Post in Approval Group, and edit the post before it's approved.
            - **Confirm the post is still "Pending".**
    - As User1:
        - Approve the post.
    - As User3:
        - Edit the post.
    - As User2:
        - View Approval Group.
            - **Confirm the edited post is shown, and its menu offers the flag.**

### [Permissions](documentation/testing/test-cases/GroupPost/update/permissions.md)
