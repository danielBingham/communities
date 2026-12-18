## [Update GroupModeration](documentation/testing/test-cases/GroupModeration/update/permissions.md)

Cases covering GroupModeration updating.  Who can moderate the posts in a group?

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

- [ ] Every group and subgroup contains posts that have been flagged.

- [ ] User1 has been created and added as an admin of each group and subgroup.
- [ ] User2 has been created and added as a moderator of each group and subgroup.
- [ ] User3 has been created and added as a member of each group and subgroup.
- [ ] User4 has been created and added as an admin only of the top level groups.
- [ ] User6 has been created and added as a member only of the top level groups.
- [ ] User7 has been created and is a non-member of all groups.

Parent Group Admins admin their groups' subgroups, and so moderate them,
as they can list a subgroup's moderation queue (see
[Query GroupModeration](documentation/testing/test-cases/GroupModeration/query/permissions.md)).
The web app only offers moderation to a group's members, though: a Parent
Group Admin has to join a subgroup to moderate its posts there.

#### Top level Groups

##### Public Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Private Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Hidden Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Private Subgroups of Public Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Hidden Subgroups of Public Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

#### Subgroups of Private Groups

##### Open Subgroups of Private Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Private Subgroups of Private Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Hidden Subgroups of Private Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

#### Subgroups of Hidden Groups

##### Open Subgroups of Hidden Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Private Subgroups of Hidden Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)

##### Hidden Subgroups of Hidden Groups

- [ ] Non-members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Members **cannot** moderate posts. (covered: integration)
- [ ] Parent Group Admins **can** moderate posts. (covered: integration)
- [ ] Members **cannot** moderate posts. (covered: integration)
- [ ] Group Moderators **can** moderate posts. (covered: integration)
- [ ] Group Admins **can** moderate posts. (covered: integration)
