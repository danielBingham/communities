## [Update Contribution: Change Amount](documentation/testing/test-cases/Contribution/update/smoke-test.md)

Cases covering changing a monthly contribution's amount through Stripe's
customer portal.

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

#### Cases

- [ ] As a contributor, I can change my contribution's amount.
    - As User1:
        - Open Account, then Contribution, and click "Change Amount".
            - **Confirm Stripe's portal opens in the same tab, on the page for changing User1's $10 contribution.**
        - Choose $15 and confirm.
            - **Confirm Stripe sends you back to the Contribution page, which shows "Contributing $15 / month".**
