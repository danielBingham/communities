## [Delete Contribution: Cancel](documentation/testing/test-cases/Contribution/delete/smoke-test.md)

Cases covering cancelling a monthly contribution.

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

- [ ] As a contributor, I can cancel my contribution.
    - As User1:
        - Open Account, then Contribution, and click "Cancel Contribution".
            - **Confirm a dialog asks "Cancel your $10 / month contribution?" and says it stops immediately.**
        - Click "Cancel Contribution" in the dialog.
            - **Confirm the page says "Your $10 / month contribution has been cancelled."**
            - **Confirm the contribution is gone and the contribution cards are back.**
