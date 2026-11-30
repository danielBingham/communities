## [Read Group](documentation/testing/test-cases/Group/read/permissions.md)

Cases covering reading groups: who can see that a group exists and read its
description, and who can view its content.

### Permissions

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

- [ ] Every group and subgroup contains posts.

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

#### Top level Groups

##### Public Groups

- [ ] Group Admins **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Public Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Public Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Public Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Public Group. (covered: integration)
- [ ] Members **can** view the content of a Public Group. (covered: integration)
- [ ] Invited/Requested members **can** view the content of a Public Group. (covered: integration)
- [ ] Non-members **can** view the content of a Public Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Public Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Public Group. (covered: integration)

##### Private Groups

- [ ] Group Admins **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Private Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Private Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Private Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Private Group. (covered: integration)
- [ ] Members **can** view the content of a Private Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Private Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Private Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Private Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Private Group. (covered: integration)

##### Hidden Groups

- [ ] Group Admins **can** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Hidden Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Hidden Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Hidden Group. (covered: integration)
- [ ] Members **can** view the content of a Hidden Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Hidden Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Hidden Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Hidden Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Hidden Group. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

- [ ] Group Admins **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Public - Public Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Members **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Parent Group Moderators **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Parent Group Members **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Invited/Requested members **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Non-members **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Public - Public Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Public - Public Group. (covered: integration)

##### Private Subgroups of Public Groups

- [ ] Group Admins **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Public - Private Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Public - Private Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Public - Private Group. (covered: integration)
- [ ] Members **can** view the content of a Public - Private Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Public - Private Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Public - Private Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Public - Private Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Public - Private Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Public - Private Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Public - Private Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Public - Private Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Public - Private Group. (covered: integration)

##### Hidden Subgroups of Public Groups

- [ ] Group Admins **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **cannot** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **cannot** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Public - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Members **can** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Public - Hidden Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Public - Hidden Group. (covered: integration)

#### Subgroups of Private Groups

##### Open Subgroups of Private Groups

- [ ] Group Admins **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Private - Open Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Members **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Parent Group Moderators **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Parent Group Members **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Private - Open Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Private - Open Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Private - Open Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Private - Open Group. (covered: integration)

##### Private Subgroups of Private Groups

- [ ] Group Admins **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Non-members **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Private - Private Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Private - Private Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Private - Private Group. (covered: integration)
- [ ] Members **can** view the content of a Private - Private Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Private - Private Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Private - Private Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Private - Private Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Private - Private Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Private - Private Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Private - Private Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Private - Private Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Private - Private Group. (covered: integration)

##### Hidden Subgroups of Private Groups

- [ ] Group Admins **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **cannot** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **cannot** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Private - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Members **can** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Private - Hidden Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Private - Hidden Group. (covered: integration)

#### Subgroups of Hidden Groups

##### Open Subgroups of Hidden Groups

- [ ] Group Admins **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Hidden - Open Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Members **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Parent Group Moderators **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Parent Group Members **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Hidden - Open Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Hidden - Open Group. (covered: integration)

##### Private Subgroups of Hidden Groups

- [ ] Group Admins **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Hidden - Private Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Members **can** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Hidden - Private Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Hidden - Private Group. (covered: integration)

##### Hidden Subgroups of Hidden Groups

- [ ] Group Admins **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Moderators **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Members **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Admins **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Moderators **cannot** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Parent Group Members **cannot** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Non-members **cannot** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Site moderators **can** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Banned members **cannot** see a Hidden - Hidden Group exists and read its description. (covered: integration)
- [ ] Group Admins **can** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Group Moderators **can** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Members **can** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Parent Group Admins **can** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Parent Group Moderators **cannot** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Parent Group Members **cannot** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Invited/Requested members **cannot** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Non-members **cannot** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Site moderators **can** view the content of a Hidden - Hidden Group. (covered: integration)
- [ ] Banned members **cannot** view the content of a Hidden - Hidden Group. (covered: integration)

#### Groups removed by site moderators

- [ ] Members **cannot** view a group site moderators have removed.
- [ ] Group Admins **cannot** view a group site moderators have removed.
- [ ] Non-members **cannot** find a group site moderators have removed.
- [ ] Site moderators **can** view a group site moderators have removed.
