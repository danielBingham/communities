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
        - Visit Public Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Public Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Public Group".**
            - **Confirm Public Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Public Group and click "Accept".
            - **Confirm you're a member of Public Group, and its posts are visible.**
    - As User2:
        - Open Public Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Private Group by email.
    - As User2:
        - Visit Private Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Private Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Private Group".**
            - **Confirm Private Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Private Group and click "Accept".
            - **Confirm you're a member of Private Group, and its posts are visible.**
    - As User2:
        - Open Private Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Hidden Group by email.
    - As User2:
        - Visit Hidden Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Hidden Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Hidden Group".**
            - **Confirm Hidden Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Hidden Group and click "Accept".
            - **Confirm you're a member of Hidden Group, and its posts are visible.**
    - As User2:
        - Open Hidden Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Public subgroup of a Public Group by email.
    - As User2:
        - Visit Public - Public Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Public - Public Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Public - Public Group".**
            - **Confirm Public - Public Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Public - Public Group and click "Accept".
            - **Confirm you're a member of Public - Public Group, and its posts are visible.**
    - As User2:
        - Open Public - Public Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Public Group by email.
    - As User2:
        - Visit Public - Private Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Public - Private Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Public - Private Group".**
            - **Confirm Public - Private Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Public - Private Group and click "Accept".
            - **Confirm you're a member of Public - Private Group, and its posts are visible.**
    - As User2:
        - Open Public - Private Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Public Group by email.
    - As User2:
        - Visit Public - Hidden Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Public - Hidden Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Public - Hidden Group".**
            - **Confirm Public - Hidden Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Public - Hidden Group and click "Accept".
            - **Confirm you're a member of Public - Hidden Group, and its posts are visible.**
    - As User2:
        - Open Public - Hidden Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to an Open subgroup of a Private Group by email.
    - As User2:
        - Visit Private - Open Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Private - Open Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Private - Open Group".**
            - **Confirm Private - Open Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Private - Open Group and click "Accept".
            - **Confirm you're a member of Private - Open Group, and its posts are visible.**
    - As User2:
        - Open Private - Open Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Private Group by email.
    - As User2:
        - Visit Private - Private Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Private - Private Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Private - Private Group".**
            - **Confirm Private - Private Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Private - Private Group and click "Accept".
            - **Confirm you're a member of Private - Private Group, and its posts are visible.**
    - As User2:
        - Open Private - Private Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Private Group by email.
    - As User2:
        - Visit Private - Hidden Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Private - Hidden Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Private - Hidden Group".**
            - **Confirm Private - Hidden Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Private - Hidden Group and click "Accept".
            - **Confirm you're a member of Private - Hidden Group, and its posts are visible.**
    - As User2:
        - Open Private - Hidden Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to an Open subgroup of a Hidden Group by email.
    - As User2:
        - Visit Hidden - Open Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Hidden - Open Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Hidden - Open Group".**
            - **Confirm Hidden - Open Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Hidden - Open Group and click "Accept".
            - **Confirm you're a member of Hidden - Open Group, and its posts are visible.**
    - As User2:
        - Open Hidden - Open Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Private subgroup of a Hidden Group by email.
    - As User2:
        - Visit Hidden - Private Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Hidden - Private Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Hidden - Private Group".**
            - **Confirm Hidden - Private Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Hidden - Private Group and click "Accept".
            - **Confirm you're a member of Hidden - Private Group, and its posts are visible.**
    - As User2:
        - Open Hidden - Private Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

- [ ] As a group moderator, I can invite non-users to a Hidden subgroup of a Hidden Group by email.
    - As User2:
        - Visit Hidden - Hidden Group -> Members, click "Invite by Email", enter an email
          address that belongs to no account, and click "Invite Friends".
            - **Confirm the address is listed under Hidden - Hidden Group's Email Invitations.**
            - **Confirm an invitation email arrives at that address.**
    - As the invitee:
        - Follow the invitation link, register, and finish signing up.
            - **Confirm a notification is received that User2 invited you to join group "Hidden - Hidden Group".**
            - **Confirm Hidden - Hidden Group is listed under Your Groups, with "Accept" and "Reject".**
        - Visit Hidden - Hidden Group and click "Accept".
            - **Confirm you're a member of Hidden - Hidden Group, and its posts are visible.**
    - As User2:
        - Open Hidden - Hidden Group -> Members.
            - **Confirm the invitee is listed as a member, and is no longer under Email Invitations.**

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
