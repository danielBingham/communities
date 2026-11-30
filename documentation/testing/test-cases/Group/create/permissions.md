## [Create Group](documentation/testing/test-cases/Group/create/permissions.md)

Cases covering group creation.

### Permissions

#### Pre-requisites

- [ ] User1 has been created.
- [ ] User2 has been created.
- [ ] User3 has been created.
- [ ] A Public, a Private, a Hidden and a Private-Open parent group have each
      been created with User1 as their creating admin.
- [ ] User4 has been added as a second admin, User5 as a moderator and User6
      as a plain member of each parent group.
- [ ] User7 has been created and is a non-member of every parent group.
- [ ] Sample images are available to upload as group images.

#### Subgroup creation permissions

- [ ] A parent group's creating admin **can** create a subgroup. (covered: integration)
- [ ] A second parent group admin **can** create a subgroup. (covered: integration)
- [ ] A parent group moderator **cannot** create a subgroup. (covered: integration)
- [ ] A parent group member **cannot** create a subgroup. (covered: integration)
- [ ] A non-member of the parent **cannot** create a subgroup. (covered: integration)

#### Subgroup type matrix

- [ ] Under a PUBLIC parent, an admin **can** create an OPEN subgroup ('open'). (covered: integration)
- [ ] Under a PUBLIC parent, an admin **can** create a PRIVATE subgroup ('private'). (covered: integration)
- [ ] Under a PUBLIC parent, an admin **can** create a HIDDEN subgroup ('hidden'). (covered: integration)
- [ ] Under a PRIVATE parent, an admin **can** create an OPEN subgroup ('private-open'). (covered: integration)
- [ ] Under a PRIVATE parent, an admin **can** create a PRIVATE subgroup ('private'). (covered: integration)
- [ ] Under a PRIVATE parent, an admin **can** create a HIDDEN subgroup ('hidden'). (covered: integration)
- [ ] Under a HIDDEN parent, an admin **can** create an OPEN subgroup ('hidden-open'). (covered: integration)
- [ ] Under a HIDDEN parent, an admin **can** create a PRIVATE subgroup ('hidden-private'). (covered: integration)
- [ ] Under a HIDDEN parent, an admin **can** create a HIDDEN subgroup ('hidden'). (covered: integration)
- [ ] Under a PRIVATE-OPEN parent, an admin **can** create a PRIVATE-OPEN subgroup ('private-open'). (covered: integration)
- [ ] Under a PRIVATE-OPEN parent, an admin **can** create a PRIVATE subgroup ('private'). (covered: integration)
- [ ] Under a PRIVATE-OPEN parent, an admin **can** create a HIDDEN subgroup ('hidden'). (covered: integration)
