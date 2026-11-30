## [Delete Group](documentation/testing/test-cases/Group/delete/full-regression.md)

Cases covering group deletion.

### [Smoke Test](documentation/testing/test-cases/Group/delete/smoke-test.md)

### Full Regression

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
- [ ] A Group has been created with User1 as admin, and contains posts made by
      User1, which User1's feed shows.

#### Cases

- [ ] As a group admin, deleting a group asks me to confirm first. (covered: e2e)
    - As User1:
        - Go to Group -> Settings -> Delete Group.
            - **Confirm a confirmation prompt is shown.**
        - Cancel the prompt.
            - **Confirm the group still exists.**

- [ ] As a group admin, deleting a group removes it from my Groups list and my feed. (covered: e2e)
    - As User1:
        - Note a post from the Group in your feed.
        - Delete the Group.
            - **Confirm the group no longer appears in your Groups list.**
            - **Confirm the group's posts no longer appear in your feed.**

#### Authentication and existence

- [ ] As an unauthenticated visitor, I cannot delete a group. (covered: integration)
    - As unauthenticated user:
        - Attempt to delete the Group.
            - **Confirm the request is refused before the id is validated.**

- [ ] As a user, a malformed or missing group is rejected. (covered: integration)
    - As User1:
        - Attempt to delete a non-UUID id.
            - **Confirm the request is refused with a validation error.**
        - Attempt to delete an empty-ish id.
            - **Confirm the request is refused with a validation error.**
            - **Confirm the id is validated before existence is checked.**
        - Attempt to delete a group that doesn't exist.
            - **Confirm a not found result.**
        - Delete a group, then attempt to delete it again.
            - **Confirm a not found result.**

#### Cascades

- [ ] As a group admin, deleting a fully populated group removes all of its content. (covered: integration)
    - As User1:
        - Delete a group that has members, posts, comments and reactions.
            - **Confirm the group itself is removed.**
            - **Confirm the group's members are removed.**
            - **Confirm the group's subscription is removed.**
            - **Confirm the group's posts are removed.**
            - **Confirm the comments on those posts are removed.**
            - **Confirm the group's slug is freed for reuse.**

- [ ] As a group admin, deleting a parent deletes its whole subgroup tree. (covered: integration)
    - As User1:
        - Delete a parent group that has a tree of subgroups beneath it.
            - **Confirm the whole subgroup tree is deleted with the parent.**
            - **Confirm the posts belonging to every group in the tree are deleted.**

- [ ] As a group admin, deleting a subgroup leaves the rest of the tree intact. (covered: integration)
    - As User1:
        - Delete a single subgroup from a tree.
            - **Confirm the parent, its sibling and their posts are untouched.**

- [ ] As a group admin, deleting a group does not touch unrelated data. (covered: integration)
    - As User1:
        - Delete a group.
            - **Confirm the owner's other groups are untouched.**
            - **Confirm posts in other groups are untouched.**
            - **Confirm the owner's feed posts are untouched.**
            - **Confirm memberships in other groups are untouched.**

#### Response

- [ ] As a group admin, a successful delete returns the deleted entity. (covered: integration)
    - As User1:
        - Delete a group.
            - **Confirm the deleted entity and its relations are returned.**

### [Permissions](documentation/testing/test-cases/Group/delete/permissions.md)
