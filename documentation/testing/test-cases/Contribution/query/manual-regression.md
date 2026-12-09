## [Query Contribution](documentation/testing/test-cases/Contribution/query/manual-regression.md)

Cases covering seeing your monthly contributions on the account page's
Contribution tab.

### [Smoke Test](documentation/testing/test-cases/Contribution/query/smoke-test.md)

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
- [ ] User3 has been created, has confirmed their email, and has never
      contributed.
- [ ] You can sign in to the sandbox's Stripe Dashboard.
- [ ] You can query the local database.

#### Finding contributions by email

- [ ] As a user, I can see a contribution I made with my email before it was linked to my account.
    - As an unauthenticated visitor:
        - Open the $5 Payment Link from `stripe.links` directly, and pay with User3's email, typed in capitals.
    - As User3:
        - Open Account, then Contribution.
            - **Confirm the page shows "Contributing $5 / month".**
            - **Confirm `stripe_customers` has a row for the new Stripe Customer with User3's id, `linked_by` 'email' and `amount` 500.**

- [ ] As a user, I can't see a contribution made with a different email, but I can manage it on Stripe.
    - As an unauthenticated visitor:
        - Open the $10 Payment Link from `stripe.links` directly, and pay with an email that isn't User3's.
    - As User3:
        - Open Account, then Contribution.
            - **Confirm the $10 contribution isn't shown.**
        - Click "Manage Contributions on Stripe".
            - **Confirm Stripe's portal login opens in a new tab, where logging in with the other email shows the $10 contribution.**

#### Contributions on other prices

- [ ] As a user, I can see a contribution on a price we no longer offer.
    - As User3:
        - Open the $40 Payment Link from `stripe.links`, with User3's email, and pay.
        - Open Account, then Contribution.
            - **Confirm the page shows "Contributing $40 / month" alongside User3's other contributions.**

#### Keeping up with Stripe

- [ ] As a contributor, changes made on Stripe show when I come back to the page.
    - As User3:
        - Open Account, then Contribution, and note the contributions shown.
    - In the Stripe Dashboard:
        - Cancel User3's $5 subscription immediately.
    - As User3:
        - Switch to another tab and back to the Contribution page.
            - **Confirm the $5 contribution is gone, without reloading.**
            - **Confirm `stripe_customers.amount` for that Customer is now 0.**

- [ ] As a contributor whose payment failed, I'm asked to update my payment method.
    - In the Stripe Dashboard:
        - Make one of User3's subscriptions `past_due` (for example, with a test clock and the card `4000 0000 0000 0341`).
    - As User3:
        - Open Account, then Contribution.
            - **Confirm that contribution says the last payment didn't go through, with a link to update the payment method on Stripe.**

#### When Stripe is unavailable

- [ ] As a user, I can still contribute when we can't reach Stripe.
    - Set `COMMUNITIES_STRIPE_SECRET_KEY=disabled` (or a key Stripe rejects) and restart the web application.
    - As User3:
        - Open Account, then Contribution.
            - **Confirm a spinner shows while loading, then "We couldn't check for your contribution right now", with the contribution cards.**
    - Restore the sandbox key and restart the web application.
