## [Delete GroupMember](documentation/testing/test-cases/GroupMember/delete/permissions.md)

Cases covering GroupMember deletion: leaving a group, declining or cancelling
a pending membership, and removing another member.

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

#### Permissions on Open groups

- [ ] A Group Moderator **cannot** remove another moderator. (covered: integration)
- [ ] A Group Moderator **cannot** remove an admin. (covered: integration)
- [ ] A Group Admin **cannot** remove another admin. (covered: integration)
- [ ] A site moderator **cannot** remove an admin. (covered: integration)
- [ ] A plain Member **cannot** remove another member. (covered: integration)
- [ ] A pending invitee **cannot** remove another member. (covered: integration)
- [ ] A plain Member **cannot** remove a moderator. (covered: integration)
- [ ] A non-member **cannot** remove a member. (covered: integration)
- [ ] A non-member **cannot** remove an admin. (covered: integration)
- [ ] A banned member **cannot** remove another member, and is told the group is not found. (covered: integration)
- [ ] A banned member **cannot** remove themselves, and is told the group is not found. (covered: integration)
- [ ] A Group Moderator **can** remove a member. (covered: integration)
- [ ] A Group Admin **can** remove a moderator. (covered: integration)
- [ ] A member **can** remove themselves (leave the group). (covered: integration)
- [ ] A site moderator **can** remove a member. (covered: integration)
- [ ] A Group Moderator **can** remove a banned member. (covered: integration)
- [ ] A moderator **can** remove themselves (leave the group). (covered: integration)

#### Permissions on Private groups

- [ ] A non-member **cannot** remove a member, and is told it is forbidden rather than not found. (covered: integration)
- [ ] A Group Moderator **can** remove a member. (covered: integration)
- [ ] A Group Admin **can** remove a member. (covered: integration)
- [ ] A member **can** remove themselves. (covered: integration)

#### Permissions on Hidden groups

- [ ] A non-member **cannot** remove a member, and is told it is not found rather than forbidden. (covered: integration)
- [ ] A Group Moderator **can** remove a member. (covered: integration)
- [ ] A member **can** remove themselves. (covered: integration)
- [ ] A pending invitee **can** decline by removing their own row. (covered: integration)

#### Permissions on Subgroups

- [ ] A Parent Group Moderator **cannot** remove a child member. (covered: integration)
- [ ] A Parent Group Member **cannot** remove a child member. (covered: integration)
- [ ] An outsider **cannot** remove a member of a HIDDEN-OPEN subgroup, and is told it is not found. (covered: integration)
- [ ] A Parent Group Admin **cannot** remove the child's admin. (covered: integration)
- [ ] A Parent Group Admin **can** remove a child member. (covered: integration)
- [ ] A child Group Moderator **can** remove a child member. (covered: integration)
- [ ] A Parent Group Admin **can** remove a child moderator. (covered: integration)

#### Self-removal from compound subgroup types

- [ ] A member **can** leave a PRIVATE-OPEN subgroup. (covered: integration)
- [ ] A member **can** leave a HIDDEN-OPEN subgroup. (covered: integration)
- [ ] A member **can** leave a HIDDEN-PRIVATE subgroup. (covered: integration)

#### Membership lifecycle removals

- [ ] An invited user **can** decline by removing their own invitation. (covered: integration)
- [ ] A Group Moderator **can** rescind an invitation. (covered: integration)
- [ ] A requesting user **can** cancel their own request. (covered: integration)
- [ ] A Group Moderator **can** reject a request by removing it. (covered: integration)
