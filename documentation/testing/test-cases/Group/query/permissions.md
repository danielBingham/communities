## [Query Group](documentation/testing/test-cases/Group/query/permissions.md)

Cases covering group querying: the Find Group list and the search control.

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

The Find Group list shows the groups each user can see exist; see
[Read Group](documentation/testing/test-cases/Group/read/permissions.md).

#### Top level Groups

##### Public Groups

- [ ] Group Admins **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Public Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Public Group in the Find Group list. (covered: integration)

##### Private Groups

- [ ] Group Admins **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Private Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Private Group in the Find Group list. (covered: integration)

##### Hidden Groups

- [ ] Group Admins **can** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Hidden Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Hidden Group in the Find Group list. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

- [ ] Group Admins **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Public - Public Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Public - Public Group in the Find Group list. (covered: integration)

##### Private Subgroups of Public Groups

- [ ] Group Admins **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Public - Private Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Public - Private Group in the Find Group list. (covered: integration)

##### Hidden Subgroups of Public Groups

- [ ] Group Admins **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **cannot** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Public - Hidden Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Public - Hidden Group in the Find Group list. (covered: integration)

#### Subgroups of Private Groups

##### Open Subgroups of Private Groups

- [ ] Group Admins **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Private - Open Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Private - Open Group in the Find Group list. (covered: integration)

##### Private Subgroups of Private Groups

- [ ] Group Admins **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Non-members **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Private - Private Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Private - Private Group in the Find Group list. (covered: integration)

##### Hidden Subgroups of Private Groups

- [ ] Group Admins **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **cannot** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Private - Hidden Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Private - Hidden Group in the Find Group list. (covered: integration)

#### Subgroups of Hidden Groups

##### Open Subgroups of Hidden Groups

- [ ] Group Admins **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Hidden - Open Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Hidden - Open Group in the Find Group list. (covered: integration)

##### Private Subgroups of Hidden Groups

- [ ] Group Admins **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Hidden - Private Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Hidden - Private Group in the Find Group list. (covered: integration)

##### Hidden Subgroups of Hidden Groups

- [ ] Group Admins **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Group Moderators **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Members **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Admins **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Parent Group Members **cannot** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Non-members **cannot** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Site moderators **can** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
- [ ] Banned members **cannot** find a Hidden - Hidden Group in the Find Group list. (covered: integration)
