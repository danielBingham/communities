## [Read User](documentation/testing/test-cases/User/read/manual-regression.md)

Cases covering viewing a user's profile and the fields that are disclosed to
each kind of viewer.

NOTE: This file is new.  It gives the manual counterparts for the
`GET /user/:id` Integration suite, which previously had no manual test case
definitions.

### [Smoke Test](documentation/testing/test-cases/User/read/smoke-test.md)

### Manual Regression

#### Pre-requisites

- [ ] User1 has been created and has set a profile image, a name and an
      "About You".

#### Cases

- [ ] As a user, my own profile page shows the fields I have set.
    - As User1:
        - Set a profile image, name and "About You", then load your own profile page.
            - **Confirm the profile image, name and about text all render correctly.**
