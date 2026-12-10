## [Query GroupMember](documentation/testing/test-cases/GroupMember/query/permissions.md)

Cases covering searching or browsing for GroupMembers.

### Permissions

Email Invitations cannot be created or read by the Integration suite, so the
Email Invitation list cases live here.

The lists below are checked against the individually readable member for every
role and group type.  The expected visibility for each role is defined in
[Read GroupMember](documentation/testing/test-cases/GroupMember/read/permissions.md).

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

- [ ] At least one group has more members than fit on a single page.

- [ ] Every group and subgroup has outstanding Email Invitations.

#### Cases

- [ ] As a non-member, I **cannot** browse the member lists of a Private Group. (covered: integration)

#### Top level Groups

##### Public Groups

- [ ] Group Moderators **can** query Email Invitations.

- [ ] Non-members **can** query Members. (covered: integration)
- [ ] Non-members **can** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)

##### Private Groups

- [ ] Group Moderators **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)

##### Hidden Groups

- [ ] Group Moderators **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **can** query Members. (covered: integration)
- [ ] Non-members **can** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **can** query Members. (covered: integration)
- [ ] Parent Group Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Private Subgroups of Public Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Hidden Subgroups of Public Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

#### Subgroups of Private Groups

##### Public Subgroups of Private Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **can** query Members. (covered: integration)
- [ ] Parent Group Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Private Subgroups of Private Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Hidden Subgroups of Private Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

#### Subgroups of Hidden Groups

##### Public Subgroups of Hidden Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **can** query Members. (covered: integration)
- [ ] Parent Group Members **can** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Private Subgroups of Hidden Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

##### Hidden Subgroups of Hidden Groups

- [ ] Group Moderators **can** query Email Invitations.
- [ ] Parent Group Admins **can** query Email Invitations.

- [ ] Non-members **cannot** query Members. (covered: integration)
- [ ] Non-members **cannot** query Administrators. (covered: integration)
- [ ] Members **can** query Members. (covered: integration)
- [ ] Members **can** query Administrators. (covered: integration)
- [ ] Parent Group Members **cannot** query Members. (covered: integration)
- [ ] Parent Group Members **cannot** query Administrators. (covered: integration)
- [ ] Group Moderators **can** query Invitations. (covered: integration)
- [ ] Group Moderators **can** query Requests. (covered: integration)
- [ ] Group Moderators **can** query Banned Users. (covered: integration)
- [ ] Parent Group Admins **can** query Members. (covered: integration)
- [ ] Parent Group Admins **can** query Administrators. (covered: integration)
- [ ] Parent Group Admins **can** query Invitations. (covered: integration)
- [ ] Parent Group Admins **can** query Requests. (covered: integration)
- [ ] Parent Group Admins **can** query Banned Users. (covered: integration)

#### Blocks

- [ ] Members **cannot** see members who have blocked them when they query Members. (covered: integration)
- [ ] Members **cannot** see members they have blocked when they query Members. (covered: integration)
- [ ] Group Moderators **can** see members who have blocked them when they query Members. (covered: integration)
- [ ] Group Moderators **can** see members they have blocked when they query Members. (covered: integration)
- [ ] Group Admins **can** see members who have blocked them when they query Members. (covered: integration)
