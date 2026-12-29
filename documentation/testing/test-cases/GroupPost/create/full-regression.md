## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/full-regression.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/create/smoke-test.md)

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

- [ ] Besides those, for the cases under Cases, Posts that need approval and
      Mentions:
    - [ ] A group set to Posting Permissions 'Members' has been created, with
          User3 as a member and User7 as a non-member.
    - [ ] A group set to Posting Permissions 'Requires Approval' has been
          created, with User2 as a moderator, and User3 and User8 as members.
    - [ ] A Private Group has been created with User3 and User8 as members.
          User3 is friends with User7, who isn't a member.

#### Cases

- [ ] As a user, the group post form reflects my posting permission. (covered: e2e)
    - As User7, a non-member of a group set to 'Members':
        - Visit the group.
            - **Confirm the "Create post" form is not shown.**
    - As User3, a member of the same group:
        - Visit the group.
            - **Confirm the "Create post" form is shown.**

- [ ] As a member of a group set to 'Requires Approval', I am told my post is pending. (covered: e2e)
    - NOTE: This case covers a current bug: the post is marked "pending", but
      no message explains that it's awaiting approval. The end-to-end test
      runs as a to-do, which reports its result without failing the run,
      until the bug is fixed.
    - As User3:
        - Post into a group set to 'Requires Approval'.
            - **Confirm a message explains the post is awaiting approval.**
            - **Confirm the post is visible to you but marked pending.**

#### Posts that need approval

- [ ] As a group moderator, I'm notified of a post awaiting approval. (covered: e2e)
    - As User3:
        - Post into the group set to 'Requires Approval'.
    - As User2:
        - **Confirm a notification is received that a post in the group is awaiting moderation.**
        - Open the notification.
            - **Confirm it opens the post, with a control to moderate it.**

- [ ] As a member, my pending post can't be seen by other members, even by its link. (covered: e2e)
    - NOTE: This case covers an open question. The post isn't on the group's
      feed, but its link shows it to anyone who can see the group's posts,
      which was intentional and is being reconsidered. The end-to-end test
      runs as a to-do, which reports its result without failing the run,
      until it's decided. See
      `documentation/issues/GroupPost/question/should-a-pending-post-be-readable-by-its-link.md`.
    - As User3:
        - Post into the group set to 'Requires Approval', and copy the post's link.
    - As User8:
        - Open the group's feed.
            - **Confirm User3's pending post isn't shown.**
        - Open the post's link.
            - **Confirm the post isn't shown.**

- [ ] As the author, I'm notified when my pending post is approved, and it's published. (covered: e2e)
    - As User2:
        - Approve User3's pending post.
    - As User3:
        - **Confirm a notification is received that the group's moderators approved your post.**
    - As User8:
        - Open the group's feed.
            - **Confirm User3's post is shown.**

- [ ] As the author, I'm notified when my pending post is rejected, and it stays hidden. (covered: e2e)
    - As User3:
        - Post into the group set to 'Requires Approval' again.
    - As User2:
        - Reject the pending post, with a reason.
    - As User3:
        - **Confirm a notification is received that the group's moderators removed your post.**
        - Open the post.
            - **Confirm it shows "Post removed by a Group moderator", with the reason.**
    - As User8:
        - Open the group's feed.
            - **Confirm the rejected post isn't shown.**

#### Mentions

- [ ] As a member, mentioning someone in a group post only notifies them if they can see it. (covered: e2e)
    - As User3:
        - Post in Private Group mentioning User8, and then User7, by typing
          their usernames after "@".
    - As User8:
        - **Confirm a notification of the mention is received.**
    - As User7:
        - **Confirm no notification of the mention is received.**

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
