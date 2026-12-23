## [Create Authentication: Log In](documentation/testing/test-cases/Authentication/create/smoke-test.md)

Cases covering logging in.

### Smoke Test

#### Pre-requisites

- [ ] User1 has been registered.
- [ ] User1 has Multifactor Authentication enabled, with an authenticator app
      enrolled and their recovery codes saved.
- [ ] An email client (mailinator) is available for User1's address.

#### Log in

- [ ] As a user, I can log in from the splash page. (covered: e2e)
    - As unauthenticated user:
        - Go to the root `/` page, and click "Log in".
        - Enter User1's email and password into the login form.
            - **Confirm authentication by navigating, posting, viewing some posts.**
        - Log out.

- [ ] As a user, I can log in through the Login page. (covered: e2e)
    - As unauthenticated user:
        - Go to the `/login` page.
        - Enter User1's email and password.
            - **Confirm authentication by navigating, posting, viewing some posts.**
        - Log out.
