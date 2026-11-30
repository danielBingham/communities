## [Query Post](documentation/testing/test-cases/Post/query/permissions.md)

Cases covering the post lists: the Everything, Friends and Global feeds, a
group's feed, and a user's profile.

Who can see a single post is covered in
[Read Post](documentation/testing/test-cases/Post/read/) and
[Read GroupPost](documentation/testing/test-cases/GroupPost/read/).

### Permissions

#### Pre-requisites

- [ ] User10 has been created and has made a PUBLIC and a PRIVATE feed post.
- [ ] User11 has been created and is friends with User10.
- [ ] User12 has been created and is **not** friends with User10.
- [ ] User13 has been created and has been blocked by User10.
- [ ] User14 has been created and has a pending friend request to User10.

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

Each row holds for the post list as a whole, and for every feed that shows the
post: a feed only narrows the list.

#### PUBLIC posts to a user's feed

- [ ] Anyone **can** find another user's PUBLIC post in the post list. (covered: integration)
- [ ] A confirmed friend **can** find a PUBLIC post in the post list. (covered: integration)
- [ ] A blocked user **cannot** find even a PUBLIC post in the post list. (covered: integration)

#### PRIVATE posts to a user's feed

- [ ] A stranger **cannot** find another user's PRIVATE post in the post list. (covered: integration)
- [ ] A confirmed friend **can** find a PRIVATE post in the post list. (covered: integration)
- [ ] A user with a pending friend request **cannot** find a PRIVATE post in the post list. (covered: integration)
- [ ] A blocked user **cannot** find a PRIVATE post in the post list. (covered: integration)
- [ ] A site moderator **can** find another user's PRIVATE post in the post list. (covered: integration)

#### Group posts

- [ ] The author **can** find their own post in a group in the post list. (covered: integration)
- [ ] A banned member **cannot** find posts from the group they were banned from in the post list. (covered: integration)

#### Top level Groups

##### Public Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **can** find posts in the post list. (covered: integration)
- [ ] Non-members **can** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Private Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Hidden Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

#### Subgroups of Public Groups

##### Public Subgroups of Public Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Non-members **can** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Private Subgroups of Public Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Hidden Subgroups of Public Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

#### Subgroups of Private Groups

##### Open Subgroups of Private Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Private Subgroups of Private Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Hidden Subgroups of Private Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

#### Subgroups of Hidden Groups

##### Open Subgroups of Hidden Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **can** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Private Subgroups of Hidden Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)

##### Hidden Subgroups of Hidden Groups

- [ ] Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Group Moderators **can** find posts in the post list. (covered: integration)
- [ ] Members **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Admins **can** find posts in the post list. (covered: integration)
- [ ] Parent Group Moderators **cannot** find posts in the post list. (covered: integration)
- [ ] Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members **cannot** find posts in the post list. (covered: integration)
- [ ] Invited/Requested members who are Parent Group Members **cannot** find posts in the post list. (covered: integration)
- [ ] Non-members **cannot** find posts in the post list. (covered: integration)
- [ ] Site moderators **can** find posts in the post list. (covered: integration)
- [ ] Banned members **cannot** find posts in the post list. (covered: integration)
