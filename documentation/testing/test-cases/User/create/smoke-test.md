## [Create User](documentation/testing/test-cases/User/create/smoke-test.md)

Cases covering creating a user: registering, registering from an
invitation, and confirming an email address.

### Smoke Test

#### Pre-requisites

##### Registration

- [ ] An email client (mailinator) is available for the addresses under test.

##### Invitation

- [ ] User1 has been registered and has made a private post.
- [ ] An email client (mailinator) is available for the invited addresses.

##### Email Confirmation

- [ ] An email client (mailinator) is available for the addresses under test.

#### Registration

Cases covering the User Registration flow.

- [ ] As a new user, I can register an account. (partially covered: e2e)
    - NOTE: The end-to-end test registers the account, then has a site admin
      confirm it in place of the confirmation email, and accepts the Terms of
      Service and closes the welcome notice. Confirming the email needs a
      person.
    - As unauthenticated user:
        - Go to the registration form and register a new user named John Doe
          with username `john-doe` (communities-john-doe@mailinator.com).
        - Attempt to register with too short a password.
            - **Confirm validation error.**
        - Attempt to register without a Date of Birth.
            - **Confirm validation error.**
        - Complete the form correctly and submit.
            - **Confirm registration succeeds.**
        - Confirm the email address.
        - Accept the Terms of Service.
        - Click "Get Started" on the welcome notice.
            - **Confirm landed in the app as an authenticated user.**
        - Turn off all email notifications.

#### Invitation

Cases covering the User Invitation flow, in which a user is sent an invitation
email and may use it to register on the platform.

- [ ] As a user, I can invite someone by email and they can register from the invitation. (partially covered: e2e)
    - NOTE: The end-to-end test sends the invitation and checks it's listed.
      Registering from it needs the invitation email.
    - As User1:
        - Invite James Smith (communities-james-smith@mailinator.com).
            - **Confirm invitation is visible under Friends -> Pending -> "Invitations".**
    - As James Smith:
        - Accept the invite and register with username `james-smith`.
            - **Confirm registration succeeds.**
        - Confirm the email address.
        - Accept the Terms of Service.
        - Click "Get Started" on the welcome notice.
        - Turn off all email notifications.
        - Attempt to view User1's profile.
            - **Confirm User1's private post is *not* visible.**
        - Accept the friend request and view User1's profile page.
            - **Confirm User1's private post is now visible.**

#### Email Confirmation

Cases covering the Email Confirmation flow.

- [ ] As a user, I can confirm my email by following the link in the email.
    - As a new user:
        - Register a new user.
        - Check the email you registered.
            - **Confirm email arrives.**
            - **Confirm email contains the token in plain text.**
            - **Confirm it contains a link.**
        - Click the link in the email.
            - **Confirm user is confirmed.**
            - **Confirm TOS page loads.**

- [ ] As a user, I can confirm my email by copying and pasting the token into the form.
    - As a new user:
        - Register a new user.
        - Check the email you registered.
            - **Confirm email arrives.**
            - **Confirm it contains a token.**
        - Copy the token into the form and click "Confirm".
            - **Confirm the user is confirmed.**
            - **Confirm the TOS page loads.**
