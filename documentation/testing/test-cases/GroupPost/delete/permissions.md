## [Delete GroupPost](documentation/testing/test-cases/GroupPost/delete/permissions.md)

Cases covering GroupPost deletion.  Who can delete the posts in a group?

Removing a post as a moderation action is covered in
[Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/).

### Permissions

#### Pre-requisites

- [ ] An Open group and a Private group have each been created, containing
      posts made by User3.
- [ ] User1 has been added as an admin and User2 as a plain member of each group.
- [ ] User7 has been created and is a non-member of both groups.
- [ ] User9 has posts in the Open group and has since been banned from it.
- [ ] A subgroup has been created containing a post by User3, with a parent
      member who can view it and a non-member who cannot.
- [ ] A site moderator has been created.

#### Permissions

- [ ] The author **can** delete their own group post. (covered: integration)
- [ ] Another group ADMIN **cannot** delete the author's post -- they can view it but are not the author. (covered: integration)
- [ ] A group MEMBER **cannot** delete another member's post. (covered: integration)
- [ ] A non-member **cannot** delete a PRIVATE group post -- they cannot view it. (covered: integration)
- [ ] A non-member **cannot** delete an OPEN group post -- they can view it but are not the author. (covered: integration)
- [ ] A site moderator **cannot** delete another user's group post. (covered: integration)
- [ ] The author **cannot** delete their own post once they have been banned, because they lose the ability to view it. (covered: integration)

#### Subgroup posts

- [ ] The author **can** delete their own subgroup post. (covered: integration)
- [ ] A parent member who can VIEW the post **cannot** delete it, because they are not the author. (covered: integration)
- [ ] A non-member who cannot view the post **cannot** delete it. (covered: integration)
