## [Delete User](documentation/testing/test-cases/User/delete/full-regression.md)

Cases covering user deletion.

### [Manual Regression](documentation/testing/test-cases/User/delete/manual-regression.md)

### Full Regression

#### Pre-requisites

- [ ] An authenticator app is available to enrol for the MFA case.
- [ ] User1 has registered and has made a PUBLIC feed post.
- [ ] User2 has registered, is friends with User1, has commented on and liked
      User1's post, and has made their own PUBLIC feed post.
- [ ] A Public Group, Public Group, has been created with User2 as a member
      and User1 as its admin. User2 has posted in it.
- [ ] User3 has registered and is logged in on a second browser.
- [ ] A site admin has been created.

#### Cases

- [ ] As a user with MFA, I can delete my account. (covered: e2e)
    - As an unauthenticated user:
        - Register a new user account.
        - Turn on Multifactor Authentication.
        - Delete account.
            - **Confirm account successfully deletes.**
            - **Confirm the account can no longer be logged into.**

#### What deleting removes

- [ ] As a user, deleting my account removes everything I made. (covered: e2e)
    - As User2:
        - Delete your account.
            - **Confirm you're logged out.**
        - Log in with User2's email and password.
            - **Confirm the log in fails.**
    - As User1:
        - Open your PUBLIC post.
            - **Confirm User2's comment and like are gone, and the like count went down.**
        - Look for User2's PUBLIC post in your feed.
            - **Confirm it's gone.**
        - Go to User2's profile by its address.
            - **Confirm User2 isn't found.**
        - Open your Friends list.
            - **Confirm User2 isn't listed.**
        - Open Public Group's feed and member list.
            - **Confirm User2's post and membership are gone.**

- [ ] As a group member, someone who deleted their account is no longer counted in the group. (covered: e2e, integration)
    - As User1:
        - Note Public Group's member and post counts on the Your Groups page.
    - As a member of Public Group other than User1:
        - Delete your account, after posting in Public Group.
    - As User1:
        - Reload the Your Groups page.
            - **Confirm Public Group's member count and post count each went down by one.**

- [ ] As a site admin, I can delete another user from the admin user list, ending their sessions. (covered: e2e)
    - As the site admin:
        - Go to Admin, click "Users", open the menu on User3's row, and click "Delete".
            - **Confirm the app asks whether you're sure you want to delete User3.**
        - Click "Yes".
            - **Confirm User3 is removed from the list.**
    - As User3, in the second browser:
        - Open any page, or take any action.
            - **Confirm the app logs you out.**

### [Permissions](documentation/testing/test-cases/User/delete/permissions.md)
