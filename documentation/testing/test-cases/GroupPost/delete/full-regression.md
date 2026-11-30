## [Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/full-regression.md)

Cases covering GroupPost deletion.  Who can delete the posts in a group?

Removing a post as a moderation action is covered in
[Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/).

### [Manual Regression](documentation/testing/test-cases/GroupPost/delete/manual-regression.md)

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

- [ ] As an unauthenticated visitor, I cannot delete a group post. (covered: integration)
    - As unauthenticated user:
        - Attempt to delete a post in Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, deleting a group post twice is not found the second time. (covered: integration)
    - As User3:
        - Delete your own group post, then attempt to delete it again.
            - **Confirm a not found result.**

### [Permissions](documentation/testing/test-cases/GroupPost/delete/permissions.md)
