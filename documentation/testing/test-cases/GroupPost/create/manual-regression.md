## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/manual-regression.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

### [Smoke Test](documentation/testing/test-cases/GroupPost/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A group set to Posting Permissions 'Members' has been created, with
      User3 as a member and User7 as a non-member.
- [ ] A group set to Posting Permissions 'Requires Approval' has been created,
      with User3 as a member.
- [ ] User2 has been created and is a moderator of the group set to
      'Requires Approval'.
- [ ] User8 has been created and is a member of the group set to 'Requires
      Approval'.
- [ ] A Private Group, Private Group, has been created with User3 and User8
      as members. User3 is friends with User7, who isn't a member.

#### Cases

- [ ] As a user, the group post form reflects my posting permission.
    - As User7, a non-member of a group set to 'Members':
        - Visit the group.
            - **Confirm the "Create post" form is not shown.**
    - As User3, a member of the same group:
        - Visit the group.
            - **Confirm the "Create post" form is shown.**

- [ ] As a member of a group set to 'Requires Approval', I am told my post is pending.
    - As User3:
        - Post into a group set to 'Requires Approval'.
            - **Confirm a message explains the post is awaiting approval.**
            - **Confirm the post is visible to you but marked pending.**

#### Posts that need approval

- [ ] As a group moderator, I'm notified of a post awaiting approval.
    - As User3:
        - Post into the group set to 'Requires Approval'.
    - As User2:
        - **Confirm a notification is received that a post in the group is awaiting moderation.**
        - Open the notification.
            - **Confirm it opens the post, with a control to moderate it.**

- [ ] As a member, my pending post can't be seen by other members, even by its link.
    - NOTE: This case covers a current bug.
    - As User3:
        - Post into the group set to 'Requires Approval', and copy the post's link.
    - As User8:
        - Open the group's feed.
            - **Confirm User3's pending post isn't shown.**
        - Open the post's link.
            - **Confirm the post isn't shown.**

- [ ] As the author, I'm notified when my pending post is approved, and it's published.
    - As User2:
        - Approve User3's pending post.
    - As User3:
        - **Confirm a notification is received that the group's moderators approved your post.**
    - As User8:
        - Open the group's feed.
            - **Confirm User3's post is shown.**

- [ ] As the author, I'm notified when my pending post is rejected, and it stays hidden.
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

- [ ] As a member, mentioning someone in a group post only notifies them if they can see it.
    - As User3:
        - Post in Private Group mentioning User8, and then User7, by typing
          their usernames after "@".
    - As User8:
        - **Confirm a notification of the mention is received.**
    - As User7:
        - **Confirm no notification of the mention is received.**
