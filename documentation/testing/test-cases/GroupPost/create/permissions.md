## [Create GroupPost](documentation/testing/test-cases/GroupPost/create/permissions.md)

Cases covering GroupPost creation.  Who can post into a group, under each of
the group's Posting Permissions settings?

The composition of a post (text, images, video, links, mentions, drafts) is
covered in [Create Post](documentation/testing/test-cases/Post/create/).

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

- [ ] Every group and subgroup's Posting Permissions can be switched between
      'Anyone', 'Members', 'Requires Approval' and 'Restricted' during testing.

#### Cases

- [ ] A banned member **cannot** post into the group. (covered: integration)

#### Top level Groups

##### Public Groups

###### Posting Permissions: Anyone

- [ ] Non-members **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Private Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Hidden Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

###### Posting Permissions: Anyone

- [ ] Non-members **can** create posts. (covered: integration)
- [ ] Parent Group Members **can** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Private Subgroups of Public Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Hidden Subgroups of Public Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

#### Subgroups of Private Groups

##### Open Subgroups of Private Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **can** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Private Subgroups of Private Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Hidden Subgroups of Private Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

#### Subgroups of Hidden Groups

##### Open Subgroups of Hidden Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **can** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Private Subgroups of Hidden Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

##### Hidden Subgroups of Hidden Groups

###### Posting Permissions: Anyone

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **can** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Members

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Requires Approval

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **can** create pending posts. (covered: integration)
- [ ] Group Moderators **can** create pending posts. (covered: integration)
- [ ] Group Admins **can** create pending posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)

###### Posting Permissions: Restricted

- [ ] Non-members **cannot** create posts. (covered: integration)
- [ ] Parent Group Members **cannot** create posts. (covered: integration)
- [ ] Parent Group Admins **cannot** create posts. (covered: integration)
- [ ] Members **cannot** create posts. (covered: integration)
- [ ] Group Moderators **can** create posts. (covered: integration)
- [ ] Group Admins **can** create posts. (covered: integration)
- [ ] Banned members **cannot** create posts. (covered: integration)
