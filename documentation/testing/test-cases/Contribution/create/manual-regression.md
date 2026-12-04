## [Create Contribution: Contribute](documentation/testing/test-cases/Contribution/create/manual-regression.md)

Cases covering starting a monthly contribution through a Payment Link, and
linking it to your account when Stripe sends you back.

### [Smoke Test](documentation/testing/test-cases/Contribution/create/smoke-test.md)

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
- [ ] User2 and User3 have been created and have never contributed.
- [ ] You can query the local database.

#### Linking at checkout

- [ ] As a user, the Contribute links identify me to Stripe.
    - As User2:
        - Open Account, then Contribution, and look at the $5 card's Contribute link (for example, by copying it from the hidden link next to the button in the browser's inspector).
            - **Confirm it has `prefilled_email` set to User2's email and `client_reference_id` set to User2's id.**

- [ ] As a user, a contribution made with a different email at checkout is still linked to me.
    - As User2:
        - Click "Contribute" on the $5 card, change the email at checkout to one that isn't User2's, and pay.
            - **Confirm the Contribution page shows "Contributing $5 / month".**
            - **Confirm `stripe_customers` has a row for the new Customer with User2's id, `linked_by` 'checkout-session' and `amount` 500.**

- [ ] As a user, reloading the page after returning from checkout doesn't link again.
    - As User2:
        - After the previous case, reload the Contribution page.
            - **Confirm there's no error, and the contribution is still shown.**

- [ ] As a user who was logged out before checkout finished, my contribution is linked once I log in.
    - As User3:
        - Click "Contribute" on the $10 card, and before paying, log out of Communities in the original tab.
        - Pay with the test card.
            - **Confirm Stripe sends you to the Communities log in page.**
        - Log in as User3.
            - **Confirm the Contribution page shows "Contributing $10 / month".**

- [ ] As a user, I can't link someone else's checkout to my account.
    - As User2:
        - Note the `checkout_session_id` Stripe sent User2 back with in the case above (from the browser history, or the Checkout Session in the Stripe Dashboard).
    - As User3:
        - Open `/account/contribute?checkout_session_id=<User2's id>`.
            - **Confirm the page says "We couldn't link that contribution to your account", and doesn't show User2's contribution.**

- [ ] As a user, contributing from the About pages links my contribution too.
    - As User3:
        - Open About, then Contribute, click "Contribute" on the $5 card and pay.
            - **Confirm Stripe sends you back to the account Contribution page, which shows "Contributing $5 / month" alongside User3's $10 contribution.**
