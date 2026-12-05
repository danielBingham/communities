## [Delete Contribution: Cancel](documentation/testing/test-cases/Contribution/delete/manual-regression.md)

Cases covering cancelling a monthly contribution.

### [Smoke Test](documentation/testing/test-cases/Contribution/delete/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] The `feat-627-v1-contribution-page` feature is enabled.
- [ ] The environment uses a Stripe sandbox: its secret key is in
      `stripe.secretKey`, and its Payment Links and portal login are in
      `stripe.links` and `stripe.portal`. Each Payment Link redirects to
      `<host>/account/contribute?checkout_session_id={CHECKOUT_SESSION_ID}`
      after payment, and the sandbox's customer portal allows switching
      between the contribution prices.
- [ ] Pay with the test card `4242 4242 4242 4242`, any future date and any
      CVC.
- [ ] User2 has been created and has a $5 / month contribution.
- [ ] You can query the local database.

#### Cases

- [ ] As a contributor, I can change my mind about cancelling.
    - As User2:
        - Click "Cancel Contribution", then "Keep Contributing".
            - **Confirm the dialog closes and the contribution is still shown.**

- [ ] As a contributor, cancelling stops my contribution right away without a refund.
    - As User2:
        - Cancel the $5 contribution.
    - In the Stripe Dashboard:
        - Open User2's subscription.
            - **Confirm it's canceled now, not at the end of the period, with no refund or final invoice.**
    - In the database:
        - **Confirm `stripe_customers.amount` for that Customer is now 0.**

- [ ] As a contributor, cancelling a contribution that's already ended on Stripe tells me, and updates the page.
    - As User2:
        - Start a new contribution, and open the Contribution page.
    - In the Stripe Dashboard:
        - Cancel that subscription.
    - As User2, without leaving or reloading the page:
        - Click "Cancel Contribution", then confirm.
            - **Confirm an error says the contribution wasn't found, and after closing it, the contribution is gone.**
