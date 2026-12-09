## [Delete User](documentation/testing/test-cases/User/delete/manual-regression.md)

Cases covering user deletion.

### [Smoke Test](documentation/testing/test-cases/User/delete/smoke-test.md)

### Manual Regression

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

- [ ] As a user with MFA, I can delete my account.
    - As an unauthenticated user:
        - Register a new user account.
        - Turn on Multifactor Authentication.
        - Delete account.
            - **Confirm account successfully deletes.**
            - **Confirm the account can no longer be logged into.**

#### What deleting removes

- [ ] As a user, deleting my account removes everything I made.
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

- [ ] As a group member, someone who deleted their account is no longer counted in the group.
    - NOTE: This case covers a current bug.
    - As User1:
        - Note Public Group's member and post counts on the Your Groups page.
    - As a member of Public Group other than User1:
        - Delete your account, after posting in Public Group.
    - As User1:
        - Reload the Your Groups page.
            - **Confirm Public Group's member count and post count each went down by one.**

- [ ] As a site admin, I can delete another user from the admin user list, ending their sessions.
    - As the site admin:
        - Go to Admin, click "Users", open the menu on User3's row, and click "Delete".
            - **Confirm the app asks whether you're sure you want to delete User3.**
        - Click "Yes".
            - **Confirm User3 is removed from the list.**
    - As User3, in the second browser:
        - Open any page, or take any action.
            - **Confirm the app logs you out.**

#### Contributions

These need the `feat-627-v1-contribution-page` feature, a Stripe sandbox
(see [Query Contribution](documentation/testing/test-cases/Contribution/query/smoke-test.md)),
and two more users: User4 with a $10 / month contribution, and User5 with a
$5 / month contribution.

- [ ] As a contributor, deleting my account warns me and cancels my contribution.
    - As User4:
        - Go to Account, then Danger Zone, and click "Delete My Account".
            - **Confirm the dialog says User4 has a monthly contribution ($10 / month) that will be cancelled when the account is deleted.**
        - Click "Yes".
            - **Confirm the account is deleted.**
    - In the Stripe Dashboard:
        - **Confirm User4's subscription was canceled immediately.**

- [ ] As a contributor, my account isn't deleted if my contribution can't be cancelled.
    - Set `COMMUNITIES_STRIPE_SECRET_KEY` to a key Stripe rejects (such as `sk_test_invalid`) and restart the web application.
    - As User5:
        - Delete your account.
            - **Confirm an error says the contribution couldn't be cancelled, so the account wasn't deleted, and you're still logged in.**
    - Restore the sandbox key and restart the web application.

- [ ] As a site admin, deleting a contributor cancels their contribution.
    - As the site admin:
        - Delete User5 from the admin user list.
    - In the Stripe Dashboard:
        - **Confirm User5's subscription was canceled immediately.**
