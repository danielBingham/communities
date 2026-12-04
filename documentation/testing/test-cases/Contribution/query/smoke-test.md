## [Query Contribution](documentation/testing/test-cases/Contribution/query/smoke-test.md)

Cases covering seeing your monthly contributions on the account page's
Contribution tab.

### Smoke Test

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
- [ ] User1 has been created and has a $10 / month contribution.
- [ ] User2 has been created and has never contributed.

#### Cases

- [ ] As a contributor, I can see my monthly contribution.
    - As User1:
        - Open Account, then Contribution.
            - **Confirm a card reads "Contributing $10 / month" with the date of the next payment.**
            - **Confirm it has "Change Amount" and "Cancel Contribution" buttons.**
            - **Confirm the $5, $10 and $15 contribution cards and "Show Supporter Levels" are not shown.**
            - **Confirm "Make a One Time Contribution" and "Manage Contributions on Stripe" are still shown.**

- [ ] As a user who doesn't contribute, I can choose a contribution.
    - As User2:
        - Open Account, then Contribution.
            - **Confirm the $5, $10 and $15 contribution cards are shown, and "Show Supporter Levels" shows $20, $50 and $100.**
            - **Confirm "Make a One Time Contribution" and "Manage Contributions on Stripe" are shown.**
