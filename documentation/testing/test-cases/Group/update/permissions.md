## [Update Group](documentation/testing/test-cases/Group/update/permissions.md)

Cases covering group updates.

### Permissions

#### Pre-requisites

- [ ] An Open, a Private and a Hidden Group have each been created with User1
      as their creating admin.
- [ ] User2 has been added as a second admin, User5 as a moderator and User3
      as a plain member of each group.
- [ ] User8 has a pending invitation to each group and has not accepted.
- [ ] User9 has been banned from each group.
- [ ] User7 has been created and is a non-member of all groups.
- [ ] A site moderator has been created.
- [ ] A group tree three levels deep has been created, plus a HIDDEN-OPEN
      subgroup, with User1 as admin of each parent.
- [ ] A file has been uploaded that can be referenced by fileId.

#### Permissions on an OPEN group

- [ ] The creating admin **can** update the group. (covered: integration)
- [ ] A second admin **can** update the group. (covered: integration)
- [ ] A site moderator **can** update the group. (covered: integration)
- [ ] A group moderator **cannot** update the group. (covered: integration)
- [ ] A plain member **cannot** update the group. (covered: integration)
- [ ] A pending-invited user **cannot** update the group. (covered: integration)
- [ ] A non-member **cannot** update the group. (covered: integration)
- [ ] A banned member **cannot** update the group, and is told it is not found rather than forbidden. (covered: integration)

#### Permissions on a PRIVATE group

- [ ] The admin **can** update the group. (covered: integration)
- [ ] A member **cannot** update the group. (covered: integration)
- [ ] A non-member **cannot** update the group. (covered: integration)
- [ ] A banned member **cannot** update the group, and is told it is not found. (covered: integration)

#### Permissions on a HIDDEN group

- [ ] The admin **can** update the group. (covered: integration)
- [ ] A site moderator **can** update the group. (covered: integration)
- [ ] A member **cannot** update the group. (covered: integration)
- [ ] A pending-invited user **cannot** update the group, and is told it is forbidden because they may view it. (covered: integration)
- [ ] A non-member **cannot** update the group, and is told it is not found because they may not view it. (covered: integration)
- [ ] A banned member **cannot** update the group, and is told it is not found. (covered: integration)

#### Subgroups

- [ ] A subgroup's own admin **can** update it. (covered: integration)
- [ ] An admin of the parent **can** update the subgroup. (covered: integration)
- [ ] A plain member of the parent **cannot** update the subgroup. (covered: integration)
- [ ] A non-member **cannot** update the subgroup. (covered: integration)
- [ ] For a HIDDEN-OPEN subgroup, the subgroup's admin **can** update it. (covered: integration)
- [ ] For a HIDDEN-OPEN subgroup, a member of the parent **cannot** update it, and is told it is forbidden because they may view it. (covered: integration)
- [ ] For a HIDDEN-OPEN subgroup, a non-member of the parent **cannot** update it, and is told it is not found. (covered: integration)
- [ ] An admin of the grandparent **can** update the immediate child. (covered: integration)
- [ ] An admin of the grandparent **cannot** update the grandchild -- inheritance stops at one level. (covered: integration)
