## [Create User](documentation/testing/test-cases/User/create/full-regression.md)

Cases covering creating a user: registering, registering from an
invitation, and confirming an email address.

### [Manual Regression](documentation/testing/test-cases/User/create/manual-regression.md)

### Full Regression

#### Pre-requisites

##### Registration

- [ ] User4 has been registered and has been banned by a site admin.

##### Email Confirmation

- [ ] User5 has registered and hasn't confirmed their email.

#### Registration

Cases covering the User Registration flow.

- [ ] As someone under 18, I can't register, and nothing is kept. (covered: e2e)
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

- [ ] As a new user, I cannot register with a reserved username. (covered: e2e, integration)
    - As unauthenticated user:
        - Go to the registration form and register with the username `admin`.
            - **Confirm validation error, saying the username is reserved.**
        - Change the username to one that isn't reserved or taken and submit.
            - **Confirm registration succeeds.**

- [ ] As a banned user, I can't register again with my email. (covered: e2e, integration)
    - As unauthenticated user:
        - Register with User4's email address and a new username.
            - **Confirm registration is refused, saying you are banned.**

#### Email Confirmation

Cases covering the Email Confirmation flow.

##### Success cases

- [ ] As a user, I can logout from the email confirmation form. (covered: e2e)
    - As a new user:
        - Register a new user.
        - Click "Logout" on the email confirmation screen.
            - **Confirm logged out.**

##### Error cases

- [ ] As a user, I am shown an error when I follow a link with an invalid token. (covered: e2e)
    - As User5:
        - Follow a confirmation link with a corrupted token.
            - **Confirm an error is shown and the account stays unconfirmed.**

- [ ] As a user, I am shown an error when I manually enter an invalid token. (covered: e2e)
    - As User5:
        - Enter a token that does not match the one emailed and click "Confirm".
            - **Confirm an error is shown and the account stays unconfirmed.**

### [Permissions](documentation/testing/test-cases/User/create/permissions.md)
