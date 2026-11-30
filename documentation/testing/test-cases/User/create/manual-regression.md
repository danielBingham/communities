## [Create User](documentation/testing/test-cases/User/create/manual-regression.md)

Cases covering creating a user: registering, registering from an
invitation, and confirming an email address.

### [Smoke Test](documentation/testing/test-cases/User/create/smoke-test.md)

### Manual Regression

#### Pre-requisites

##### Registration

- [ ] A user with the username `john-doe` has been registered -- the state
      left by the Smoke Test above.
- [ ] An email client (mailinator) is available for the addresses under test.

##### Invitation

- [ ] User1 has been registered.
- [ ] User2 has been registered and has made a public post.
- [ ] An email client (mailinator) is available for the invited addresses.
- [ ] A second browser session is available.

##### Email Confirmation

- [ ] An email client (mailinator) is available for the addresses under test.

All of the email confirmation cases require access to an email inbox, so none
of them can be covered by the Integration suite.

#### Registration

Cases covering the User Registration flow.

- [ ] As a new user, I cannot register with a username that is already taken.
    - As unauthenticated user:
        - Go to the registration form and begin registering Jane Doe
          (communities-jane-doe@mailinator.com).
        - Attempt to register with the username `john-doe`.
            - **Confirm validation error.**
        - Change the username to `jane-doe` and submit.
            - **Confirm registration succeeds.**
        - Confirm the email address.
        - Accept the Terms of Service.
        - Skip "Pay What you Can".
            - **Confirm landed in the app as an authenticated user.**
        - Turn off all email notifications.

#### Invitation

Cases covering the User Invitation flow, in which a user is sent an invitation
email and may use it to register on the platform.

- [ ] As a user, an invitation cannot be accepted from the inviting user's own session.
    - As User2:
        - Invite Jenny Smith (communities-jenny-smith@mailinator.com).
            - **Confirm invitation is visible on the "Friend Requests" page.**
        - From the same browser session, attempt to accept the invite.
            - **Confirm an error is shown.**
    - As User1:
        - Go to the "Friend Requests" page.
            - **Confirm the invitation is *not* visible.**
    - As Jenny Smith:
        - From a different browser session, accept the invite and register with
          username `jenny-smith`.
            - **Confirm registration succeeds.**
        - Confirm the email address.
        - Accept the Terms of Service.
        - Skip "Pay What you Can".
        - Turn off all email notifications.
        - Accept the friend request and view User2's profile page.
            - **Confirm User2's profile is visible.**

#### Email Confirmation

Cases covering the Email Confirmation flow.

##### Success cases

- [ ] As a user, I can request a new confirmation email from the email confirmation form.
    - As a new user:
        - Register a new user.
        - Click "Resend" on the email confirmation screen.
            - **Confirm a new confirmation email is recieved.**
        - Click the confirmation link in the new email.
            - **Confirm email verification success.**

- [ ] As a user, I can logout from the email confirmation form.
    - As a new user:
        - Register a new user.
        - Click "Logout" on the email confirmation screen.
            - **Confirm logged out.**

- [ ] As a user, I can confirm my email by following the link in the email when I am logged out.
    - As a new user:
        - Register a new user.
            - **Confirm email confirmnation recieved.**
        - Log out from the email confirmation screen.
        - Follow confirmation link in the confirmation email.
            - **Confirm email confirmation form shows success message.**
            - **Confirm redirected to login page.**

- [ ] As a user, I can confirm my email by copying and pasting the token from the email.
    - As a new user:
        - Register a new user.
            - **Confirm email confirmnation recieved.**
        - Copy the token from the confirmation email.
        - Paste the token into the text box on the email confirmation screen.
        - Click "Confirm".
            - **Confirm email confirmation form shows success message.**
            - **Confirm redirected to login page.**

##### Error cases

- [ ] As a user, I am shown an error when I follow a link with an invalid token.
    - As a new, unconfirmed user:
        - Follow a confirmation link with a corrupted token.
            - **Confirm an error is shown and the account stays unconfirmed.**

- [ ] As a user, I am shown an error when I manually enter an invalid token.
    - As a new, unconfirmed user:
        - Enter a token that does not match the one emailed and click "Confirm".
            - **Confirm an error is shown and the account stays unconfirmed.**

- [ ] As a user, I am shown an error when I request a new confirmation while already confirmed.
    - As a newly confirmed user:
        - Return to the email confirmation screen and click "Resend".
            - **Confirm an error is shown and no new email is sent.**

- [ ] As a user, I am simply forwarded to TOS when I attempt to re-confirm after already confirming.
    - As a newly confirmed user:
        - Follow the confirmation link a second time.
            - **Confirm no error is shown and the TOS page loads.**
