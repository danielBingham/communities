## [Delete GroupMember](documentation/testing/test-cases/GroupMember/delete/manual-regression.md)

Cases covering GroupMember deletion: leaving a group, declining or cancelling
a pending membership, and removing another member.

### [Smoke Test](documentation/testing/test-cases/GroupMember/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, and a Hidden Group, Hidden Group, have
      been created.
- [ ] User3 has been created and added as a member of both groups.
- [ ] User5 has been created and invited to Public Group, and hasn't
      answered.
- [ ] A Private Group, Parent Group, has been created with an Open subgroup,
      Open Subgroup, that has posts in it.
- [ ] User4 has been created and is a member of Parent Group, but not of Open
      Subgroup.
- [ ] User2 has been created and is a moderator of Parent Group.
- [ ] User6 has been created and has asked to join Parent Group.
- [ ] User7 and User9 have been created and are members of Hidden Group.
      User9 has commented on a post in Hidden Group, so is subscribed to it.

#### Cases

- [ ] As a member, leaving a group is confirmed before it takes effect.
    - As User3:
        - Click "Leave Group" on Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm you are still a member.**

- [ ] As a user who left a Hidden Group, the group becomes invisible to me.
    - As User3:
        - Leave Hidden Group.
            - **Confirm the group no longer appears in your Groups list.**
        - Attempt to visit the group by URL.
            - **Confirm a not found page renders.**

- [ ] As an invited user, I can decline an invitation.
    - As User5:
        - Visit Public Group and click "Reject".
            - **Confirm the group offers "Join" instead.**
        - Open "Your Groups".
            - **Confirm Public Group isn't listed.**

- [ ] As a user, I can cancel my request to join a group.
    - As User6:
        - Visit Parent Group and click "Cancel".
            - **Confirm the group offers "Request" instead.**
    - As User2:
        - Open Parent Group -> Members -> Requests.
            - **Confirm User6's request isn't listed.**

- [ ] As a parent group member, leaving the parent group ends my access to its open subgroups.
    - As User4:
        - Visit Open Subgroup.
            - **Confirm its posts are visible.**
        - Leave Parent Group.
        - Visit Open Subgroup again.
            - **Confirm its posts are no longer visible.**

- [ ] As a member, leaving a group I can no longer see ends my subscriptions to its posts.
    - As User9:
        - Leave Hidden Group.
    - As User7:
        - Comment on the post User9 commented on.
    - As User9:
        - **Confirm no notification of User7's comment is received.**
