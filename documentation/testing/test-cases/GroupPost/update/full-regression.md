## [Update GroupPost](documentation/testing/test-cases/GroupPost/update/full-regression.md)

Cases covering GroupPost updating.  Who can edit the posts in a group?

The composition of an edit (text, images, links, drafts) is covered in
[Update Post](documentation/testing/test-cases/Post/update/).

### [Manual Regression](documentation/testing/test-cases/GroupPost/update/manual-regression.md)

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

### [Permissions](documentation/testing/test-cases/GroupPost/update/permissions.md)
