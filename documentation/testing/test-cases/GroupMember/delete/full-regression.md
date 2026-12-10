## [Delete GroupMember](documentation/testing/test-cases/GroupMember/delete/full-regression.md)

Cases covering GroupMember deletion: leaving a group, declining or cancelling
a pending membership, and removing another member.

### [Smoke Test](documentation/testing/test-cases/GroupMember/delete/smoke-test.md)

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

- [ ] A group has been created in which User1 is the only admin.
- [ ] A group has been created in which the only second admin has never
      accepted their invitation.
- [ ] A group has been created in which the only second admin has been banned.

- [ ] Private - Open Group contains posts.
- [ ] A Private Group, Request Group, has been created, and User7 has asked to
      join it.
- [ ] A Hidden Group, Subscription Group, has been created, and User3 has
      commented on a post in it, so is subscribed to it.

#### Cases

- [ ] As a member, leaving a group is confirmed before it takes effect. (covered: e2e)
    - As User3:
        - Click "Leave", under "More", on Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm you are still a member.**

- [ ] As a user who left a Hidden Group, the group becomes invisible to me. (covered: e2e)
    - As User3:
        - Leave Hidden Group.
            - **Confirm the group no longer appears in your Groups list.**
        - Attempt to visit the group by URL.
            - **Confirm a not found page renders.**

- [ ] As an invited user, I can decline an invitation. (covered: e2e)
    - As User8:
        - Visit Public Group and click "Reject".
            - **Confirm the group offers "Join" instead.**
        - Open "Your Groups".
            - **Confirm Public Group isn't listed.**

- [ ] As a user, I can cancel my request to join a group. (covered: e2e)
    - As User7:
        - Visit Request Group and click "Cancel".
            - **Confirm the group offers "Request" instead.**
    - As User2:
        - Open Request Group -> Members -> Requests.
            - **Confirm User7's request isn't listed.**

- [ ] As a parent group member, leaving the parent group ends my access to its open subgroups. (covered: e2e)
    - As User6:
        - Visit Private - Open Group.
            - **Confirm its posts are visible.**
        - Leave Private Group.
        - Visit Private - Open Group again.
            - **Confirm its posts are no longer visible.**

- [ ] As a member, leaving a group I can no longer see ends my subscriptions to its posts. (covered: e2e)
    - As User3:
        - Leave Subscription Group.
    - As User6:
        - Comment on the post User3 commented on.
    - As User3:
        - **Confirm no notification of User6's comment is received.**

#### Authentication and existence

- [ ] As an unauthenticated visitor, I cannot remove a group member. (covered: integration)
    - As unauthenticated user:
        - Attempt to remove a member of Public Group.
            - **Confirm the request is refused.**

- [ ] As a user, removing a member that doesn't exist is not found. (covered: integration)
    - As User2:
        - Attempt to remove a member of a group that doesn't exist.
            - **Confirm a not found result.**
        - Attempt to remove a userId that isn't a member of the group.
            - **Confirm a not found result.**
        - Attempt to remove a real user who is not a member of the group.
            - **Confirm a not found result.**
            - **Confirm the failure is not described as a failed update.**

- [ ] As a user, a malformed userId is rejected. (possibly deprecated) (covered: integration)
    - NOTE: This case is skipped in the Integration suite with a KNOWN BUG
      annotation: the groupId is not validated before being passed to the
      database, so a malformed UUID produces a 500 rather than a 400.
      Re-check the expectation before running.
    - As User2:
        - Attempt to remove a member using a malformed (non-UUID) userId.
            - **Confirm the request is refused with a validation error, not a server error.**

#### Last admin guard

- [ ] As the only admin, I cannot leave but I can still manage the group. (covered: integration)
    - As User1, the only admin:
        - Attempt to leave the group.
            - **Confirm the request is refused.**
        - Remove another member.
            - **Confirm the removal succeeds.**
        - Promote a second admin, then leave the group.
            - **Confirm leaving now succeeds.**
    - As the remaining admin:
        - Attempt to leave the group.
            - **Confirm the request is refused.**

- [ ] As the last real admin, a pending or banned co-admin does not let me leave. (covered: integration)
    - As User1:
        - With the only other admin never having accepted their invitation, attempt to leave.
            - **Confirm the request is refused.**
        - With the only other admin banned, attempt to leave.
            - **Confirm the request is refused.**

#### Removal side effects

- [ ] As a group moderator, a removal returns the removed row and can be undone by re-inviting. (covered: integration)
    - As User2:
        - Remove a member.
            - **Confirm the removed membership row, including its id, is returned.**
        - Invite the removed member again.
            - **Confirm the invitation is accepted.**

### [Permissions](documentation/testing/test-cases/GroupMember/delete/permissions.md)
