## [Query PostComment: A User's Comments](documentation/testing/test-cases/PostComment/query/full-regression.md)

Cases covering the list of one user's comments on their admin page: Admin,
then Users, then the user, then "Comments".

Comments on a post are covered in
[Read PostComment](documentation/testing/test-cases/PostComment/read/). That likes are hidden on this list
is covered in [Read CommentReaction](documentation/testing/test-cases/CommentReaction/read/).

### [Manual Regression](documentation/testing/test-cases/PostComment/query/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] User3 has been created and has made more than 20 comments.
- [ ] A site admin has been created.

#### Cases

- [ ] As a site admin, I can page through a user's comments.
    - As the site admin:
        - Go to User3's admin page and click "Comments".
            - **Confirm 20 comments show.**
        - Go to the next page.
            - **Confirm the rest of User3's comments show.**

### [Permissions](documentation/testing/test-cases/PostComment/query/permissions.md)
