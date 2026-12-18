## [Delete User](documentation/testing/test-cases/User/delete/manual-regression.md)

Cases covering user deletion.

### [Smoke Test](documentation/testing/test-cases/User/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] A site admin has been created.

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
