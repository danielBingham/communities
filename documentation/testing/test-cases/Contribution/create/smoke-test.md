## [Create Contribution: Contribute](documentation/testing/test-cases/Contribution/create/smoke-test.md)

Cases covering starting a monthly contribution through a Payment Link, and
linking it to your account when Stripe sends you back.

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
- [ ] User1 has been created and has never contributed.

#### Cases

- [ ] As a user, I can start a monthly contribution and see it on my account.
    - As User1:
        - Open Account, then Contribution, and click "Contribute" on the $10 card.
            - **Confirm Stripe's checkout opens in a new tab, with User1's email filled in.**
        - Pay with the test card.
            - **Confirm Stripe sends you back to the Contribution page, which says "Thank you for contributing!".**
            - **Confirm the page shows "Contributing $10 / month", and the contribution cards are gone.**
            - **Confirm the address bar no longer has `checkout_session_id`.**
