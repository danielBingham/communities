## [Update Contribution: Change Amount](documentation/testing/test-cases/Contribution/update/manual-regression.md)

Cases covering changing a monthly contribution's amount through Stripe's
customer portal.

### [Smoke Test](documentation/testing/test-cases/Contribution/update/smoke-test.md)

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
- [ ] User2 has been created and has a $5 / month contribution and a $40 /
      month contribution (from the $40 Payment Link in `stripe.links`).
- [ ] The iOS or Android app is running against this environment.
- [ ] You can query the local database.

#### Cases

- [ ] As a contributor, the new amount is stored for totals.
    - As User2:
        - Change the $5 contribution to $20.
            - **Confirm the page shows "Contributing $20 / month".**
            - **Confirm `stripe_customers.amount` for that Customer is now 2000.**

- [ ] As a contributor, I'm not charged extra for the rest of this month.
    - In the Stripe Dashboard:
        - Open User2's $20 subscription.
            - **Confirm there's no prorated invoice item, and the next invoice is for $20.**

- [ ] As a contributor on a price we no longer offer, I can change my amount.
    - As User2:
        - Click "Change Amount" on the $40 contribution.
            - **Confirm Stripe's portal offers the contribution prices, and changing to one of them works. If it doesn't, note it: we'd hide "Change Amount" for these.**

- [ ] As a contributor in the app, I can change my contribution's amount in the browser.
    - As User2, in the app:
        - Open Account, then Contribution, and click "Change Amount".
            - **Confirm the button becomes "Continue to Stripe".**
        - Click "Continue to Stripe", change the amount, and return to the app.
            - **Confirm the Contribution page shows the new amount.**
