## [Update GroupMember](documentation/testing/test-cases/GroupMember/update/manual-regression.md)

Cases covering GroupMember updates: accepting invitations, approving and
rejecting requests, banning and un-banning, and changing roles.

### [Smoke Test](documentation/testing/test-cases/GroupMember/update/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A Public Group, Public Group, has been created with User1 as an admin,
      User2 as a moderator and at least one plain member.
- [ ] User5 has been created and banned from Public Group.
- [ ] User6 has been created and is a plain member of Public Group.
- [ ] User8 has been created and is a moderator of Public Group.
- [ ] A Private Group, Private Group, has been created with User1 as an
      admin, and User4 has been created and has asked to join it.

#### Cases

- [ ] As a group moderator, the members interface only offers actions I am allowed to take.
    - As User2, a group moderator:
        - Open Public Group -> Members and open the actions menu for a plain member.
            - **Confirm "Ban" and "Remove" are offered.**
            - **Confirm "Promote to Admin" is *not* offered.**
        - Open the actions menu for an admin.
            - **Confirm no destructive actions are offered.**

- [ ] As a group admin, banning a member is confirmed before it takes effect.
    - As User1:
        - Ban a member from Public Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm the member is not banned.**

#### Notifications

- [ ] As a user, I'm notified when my request to join a group is accepted.
    - As User1:
        - Open Private Group -> Members -> Requests and accept User4's request.
    - As User4:
        - **Confirm a notification is received that your request to join group "Private Group" has been accepted.**
        - Open the notification.
            - **Confirm it opens Private Group, and its posts are visible.**

- [ ] As a member, I'm notified when I'm promoted to moderator, and then to admin.
    - As User1:
        - Open Public Group -> Members, open User6's menu and click "Promote to Moderator", then "Yes".
    - As User6:
        - **Confirm a notification is received that you've been promoted to "moderator" of group "Public Group".**
    - As User1:
        - Open User6's menu, click "Promote to Admin", and confirm.
            - **Confirm the app warns that you won't be able to undo this.**
    - As User6:
        - **Confirm a notification is received that you've been promoted to "admin" of group "Public Group".**

#### Unbanning and demoting

- [ ] As a group moderator, I can lift a ban from the banned list.
    - As User2:
        - Open Public Group -> Members -> Banned, open User5's menu and click "Unban Member".
            - **Confirm the app asks whether you're sure you want to unban User5.**
        - Click "Yes".
            - **Confirm User5 is no longer in the banned list, and is in the member list.**
    - As User5:
        - Visit Public Group.
            - **Confirm the group and its posts are visible again.**

- [ ] As a group admin, I can demote a moderator.
    - As User1:
        - Open Public Group -> Members, open User2's menu and click "Demote to Member", then "Yes".
            - **Confirm User2's role shows as member.**
    - As User2:
        - Visit Public Group and open "More".
            - **Confirm there's no "Moderation" link.**

- [ ] As a group moderator, I can resign as moderator.
    - As User8:
        - Open Public Group -> Members, open your own menu and click "Resign Moderator", then "Yes".
            - **Confirm your role shows as member.**
