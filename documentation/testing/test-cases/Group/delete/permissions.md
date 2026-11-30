## [Delete Group](documentation/testing/test-cases/Group/delete/permissions.md)

Cases covering group deletion.

### Permissions

#### Pre-requisites

- [ ] An Open, a Private and a Hidden Group have each been created with User1
      as their creating admin.
- [ ] User2 has been added as a second admin, User3 as a moderator and User4
      as a plain member of each group.
- [ ] User8 has a pending invitation to each group and has not accepted.
- [ ] User9 has been banned from each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] A site moderator has been created.
- [ ] A group tree three levels deep has been created, with User1 as admin of
      the grandparent, the parent and the child, plus a HIDDEN-OPEN subgroup.
- [ ] A fully populated group has been created with members, posts, comments
      and reactions.
- [ ] User1 owns a second group and some feed posts that must be left
      untouched by any deletion.

#### Permissions on an OPEN group

- [ ] The creating admin **can** delete the group. (covered: integration)
- [ ] A second admin **can** delete the group. (covered: integration)
- [ ] A site moderator **can** delete the group. (covered: integration)
- [ ] A group moderator **cannot** delete the group. (covered: integration)
- [ ] A plain member **cannot** delete the group. (covered: integration)
- [ ] A pending-invited user **cannot** delete the group. (covered: integration)
- [ ] A non-member **cannot** delete the group. (covered: integration)
- [ ] A banned member **cannot** delete the group, and is told it is not found rather than forbidden. (covered: integration)
- [ ] The group **is** left intact after a refused delete. (covered: integration)

#### Permissions on a PRIVATE group

- [ ] The admin **can** delete the group. (covered: integration)
- [ ] A member **cannot** delete the group. (covered: integration)
- [ ] A non-member **cannot** delete the group. (covered: integration)
- [ ] A banned member **cannot** delete the group, and is told it is not found. (covered: integration)
- [ ] The group **is** left intact after a refused delete. (covered: integration)

#### Permissions on a HIDDEN group

- [ ] The admin **can** delete the group. (covered: integration)
- [ ] A site moderator **can** delete the group. (covered: integration)
- [ ] A member **cannot** delete the group. (covered: integration)
- [ ] A pending-invited user **cannot** delete the group, and is told it is forbidden because they may view it. (covered: integration)
- [ ] A non-member **cannot** delete the group, and is told it is not found because they may not view it. (covered: integration)
- [ ] A banned member **cannot** delete the group, and is told it is not found. (covered: integration)
- [ ] The group **is** left intact after a refused delete. (covered: integration)

#### Subgroups

- [ ] A subgroup's own admin **can** delete it. (covered: integration)
- [ ] An admin of the parent **can** delete the subgroup. (covered: integration)
- [ ] A plain member of the parent **cannot** delete the subgroup. (covered: integration)
- [ ] A non-member **cannot** delete the subgroup. (covered: integration)
- [ ] The parent **is** left intact when a subgroup is deleted. (covered: integration)
- [ ] The subgroup **is** left intact after a refused delete. (covered: integration)
- [ ] For a HIDDEN-OPEN subgroup, a member of the parent **cannot** delete it, and is told it is forbidden because they may view it. (covered: integration)
- [ ] For a HIDDEN-OPEN subgroup, a non-member of the parent **cannot** delete it, and is told it is not found. (covered: integration)

#### Inheritance stops at one level

- [ ] An admin of the grandparent **cannot** delete the grandchild. (covered: integration)
- [ ] An admin of the grandparent **can** delete the immediate child. (covered: integration)
- [ ] A grandparent admin **can** delete a grandchild once they join the parent as an admin. (covered: integration)
