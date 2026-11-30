## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/full-regression.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

### [Manual Regression](documentation/testing/test-cases/GroupPost/create/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created.
    - [ ] The following subgroups of Public Group have been created:
        - [ ] A Public Group named Public - Public Group
        - [ ] A Private Group named Public - Private Group
        - [ ] A Hidden Group named Public - Hidden Group
- [ ] A Private Group, Private Group, has been created.
    - [ ] The following subgroups of Private Group have been created:
        - [ ] An Open Group named Private - Open Group
        - [ ] A Private Group named Private - Private Group
        - [ ] A Hidden Group named Private - Hidden Group
- [ ] A Hidden Group, Hidden Group, has been created.
    - [ ] The following subgroups of Hidden Group have been created:
        - [ ] An Open Group named Hidden - Open Group
        - [ ] A Private Group named Hidden - Private Group
        - [ ] A Hidden Group named Hidden - Hidden Group

- [ ] User1 has been created and added as an admin of each group.
- [ ] User2 has been created and added as a moderator of each group.
- [ ] User3 has been created and added as a member of each group.

- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User5 has been created an added as a moderator only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.

- [ ] User7 has been created and is a non-member of all groups.
- [ ] User8 has been created, has a pending invitation to each group, and has not accepted.
- [ ] User9 has been created and has been banned from each group.
- [ ] A site moderator has been created.

- [ ] Every group and subgroup's Posting Permissions can be switched between
      'Anyone', 'Members', 'Requires Approval' and 'Restricted' during testing.

#### Basics

- [ ] As an unauthenticated visitor, I cannot post into a group. (covered: integration)
    - As unauthenticated user:
        - Attempt to post into Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, view permission is a prerequisite for posting. (covered: integration)
    - As User7:
        - Attempt to post into a Private Group whose Posting Permissions are 'Anyone'.
            - **Confirm the request is refused even though 'Anyone' may post.**
    - As User3, a confirmed member of that group:
        - Post into the same group.
            - **Confirm the post is created.**

- [ ] As a user, a group post must be consistent with its group. (covered: integration)
    - As User3:
        - Attempt to create a group post with no groupId.
            - **Confirm the request is refused.**
        - Attempt to post to an OPEN group with a visibility that is not public.
            - **Confirm the request is refused.**
        - Attempt to post to a PRIVATE group with a visibility that is not private.
            - **Confirm the request is refused.**
        - Attempt a public post to a private-open subgroup.
            - **Confirm the request is refused; it must be private.**

- [ ] As a non-admin, announcement and info posts are refused. (covered: integration)
    - As User3:
        - Attempt to create an announcement post in the group.
            - **Confirm the request is refused.**
        - Attempt to create an info post in the group.
            - **Confirm the request is refused.**

#### Subgroup posting

- [ ] As a parent group member, I can post into a PRIVATE-OPEN subgroup set to 'Anyone'. (covered: integration)
    - As User6, a parent group member:
        - Post into a PRIVATE-OPEN subgroup whose Posting Permissions are 'Anyone'.
            - **Confirm the post is created; they can view it and 'anyone' may post.**
    - As User7, a non-member of both parent and subgroup:
        - Attempt to post into the same subgroup.
            - **Confirm the request is refused because they cannot view it.**

- [ ] As a parent group member, I cannot post into a PRIVATE-OPEN subgroup set to 'Members'. (covered: integration)
    - As User6, a parent group member who is not a subgroup member:
        - Attempt to post into a PRIVATE-OPEN subgroup whose Posting Permissions are 'Members'.
            - **Confirm the request is refused.**
    - As a confirmed subgroup member:
        - Post into the same subgroup.
            - **Confirm the post is created.**

### [Permissions](documentation/testing/test-cases/GroupPost/create/permissions.md)
