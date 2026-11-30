## [Create GroupMember](documentation/testing/test-cases/GroupMember/create/manual-regression.md)

Cases covering GroupMember creation: joining a group, requesting membership,
and inviting others to join.

Accepting, rejecting and banning are status transitions and are covered in
[Update GroupMember](documentation/testing/test-cases/GroupMember/update/).

### [Smoke Test](documentation/testing/test-cases/GroupMember/create/smoke-test.md)

### Manual Regression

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

- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] User2 has friends who are non-members, available to invite.
- [ ] Email addresses that belong to no account are available to invite.
- [ ] An email client (mailinator) is available for the invited addresses.

Inviting a non-user by email cannot be automated by the Integration suite, so
all email invitation cases live here.

#### Email invitations

- [ ] As a group moderator, I can invite non-users to a Public Group by email.
    - As User2:
        - Visit Public Group -> Members -> Invite and enter an email address
          that belongs to no account.
            - **Confirm the invitation is recorded.**
            - **Confirm an invitation email arrives at that address.**
        - Follow the invitation link and register.
            - **Confirm the new user lands as a member of Public Group.**

- [ ] As a group moderator, I can invite non-users to a Private Group by email.
- [ ] As a group moderator, I can invite non-users to a Hidden Group by email.
- [ ] As a group moderator, I can invite non-users to a Public subgroup of a Public Group by email.
- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Public Group by email.
- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Public Group by email.
- [ ] As a group moderator, I can invite non-users to an Open subgroup of a Private Group by email.
- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Private Group by email.
- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Private Group by email.
- [ ] As a group moderator, I can invite non-users to an Open subgroup of a Hidden Group by email.
- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Hidden Group by email.
- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Hidden Group by email.

#### The join and invite interface

- [ ] As a non-member, the join control reflects the group type.
    - As User7:
        - Visit Public Group.
            - **Confirm the control reads "Join".**
        - Visit Private Group.
            - **Confirm the control reads "Request Membership".**
        - Visit a Public subgroup of Public Group.
            - **Confirm the control reads "Join".**

- [ ] As a group moderator, the invite control only suggests users I may invite.
    - As User2:
        - Visit Public Group -> Members -> Invite and begin typing a name.
            - **Confirm the suggestion list is limited to your friends.**
            - **Confirm existing members are not suggested.**

#### Membership requests

- [ ] As a group moderator, I'm notified when someone asks to join.
    - As User7:
        - Visit Private Group and click "Request".
    - As User2:
        - **Confirm a notification is received that User7 asked to join group "Private Group".**
        - Open the notification.
            - **Confirm it opens Private Group's Requests list, with User7's request in it.**
