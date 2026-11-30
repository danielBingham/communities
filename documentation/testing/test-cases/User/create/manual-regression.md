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
- [ ] User4 has been registered and has been banned by a site admin.

##### Invitation

- [ ] User1 has been registered.
- [ ] User2 has been registered and has made a public post.
- [ ] An email client (mailinator) is available for the invited addresses.
- [ ] A second browser session is available.
- [ ] User3 has been registered and isn't friends with User1.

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

- [ ] As someone under 18, I can't register, and nothing is kept.
    - As unauthenticated user:
        - Go to the registration form and register Young Doe
          (communities-young-doe@mailinator.com), with a date of birth less
          than 18 years ago.
            - **Confirm the app says you must be at least 18 years of age to use Communities, and that your data has been deleted.**
        - Log in with that email and password.
            - **Confirm the log in fails.**
        - Register again with the same email and a date of birth more than 18
          years ago.
            - **Confirm registration succeeds, since the email isn't taken.**

- [ ] As a banned user, I can't register again with my email.
    - As unauthenticated user:
        - Register with User4's email address and a new username.
            - **Confirm registration is refused, saying you are banned.**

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

- [ ] As a user, inviting someone who already has an account sends them a friend request instead.
    - As User1:
        - Invite User3's email address.
            - **Confirm the app doesn't report an error.**
    - As User3:
        - **Confirm a friend request notification from User1 is received, and no invitation email.**
        - Go to Friends and open "Requests".
            - **Confirm User1's request is listed.**

- [ ] As a user, the Invitations page shows the people I've invited.
    - As User1:
        - Invite Jill Smith (communities-jill-smith@mailinator.com).
        - Go to Friends and open "Invitations".
            - **Confirm the invitation to Jill Smith is listed, with a "Cancel" button.**
            - **Confirm it isn't listed under "Requests".**
    - As Jill Smith:
        - Accept the invite and register with username `jill-smith`, and
          confirm the email address.
    - As User1:
        - Go to Friends and open "Invitations".
            - **Confirm Jill Smith is no longer listed.**
        - Open "Requests".
            - **Confirm the friend request to Jill Smith is listed.**

- [ ] As someone under 18 who was invited, I can't register, and the invitation is removed.
    - As User1:
        - Invite Young Smith (communities-young-smith@mailinator.com).
    - As Young Smith:
        - Accept the invite and register with a date of birth less than 18
          years ago.
            - **Confirm the app says you must be at least 18 years of age to use Communities.**
    - As User1:
        - Go to Friends and open "Invitations".
            - **Confirm Young Smith is no longer listed.**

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
