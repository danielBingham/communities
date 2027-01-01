## [Update User](documentation/testing/test-cases/User/update/permissions.md)

Cases covering the user updating their profile, preferences,
notifications, Multifactor Authentication, security fields and privacy
settings, and resetting a forgotten password.

### Permissions

#### Pre-requisites

- [ ] User1 and User2 have been created.
- [ ] A site moderator has been created.
- [ ] A site admin has been created.
- [ ] User1 has requested a password reset, and the reset email has arrived.

#### Profiles and settings

- [ ] An unauthenticated visitor **cannot** update a user. (covered: integration)
- [ ] A user **can** update their own profile and settings. (covered: integration)
- [ ] A user **cannot** update another user. (covered: integration)
- [ ] A site moderator **cannot** update another user. (covered: integration)
- [ ] A site admin **can** update another user, including their status (for example, to ban them). (covered: integration)
- [ ] A site admin **cannot** change another user's username. (covered: integration)

#### Account fields

- [ ] A user **cannot** change their own username. (covered: integration)
- [ ] A user **cannot** change their own status. (covered: integration)
- [ ] A user **can** change their email or password after re-entering their current password. (covered: integration)
- [ ] A user **cannot** change their email or password without re-entering their current password. (covered: integration)

#### Multifactor Authentication

- [ ] A user **can** set up or disable Multifactor Authentication for themselves. (covered: integration)
- [ ] A site admin **cannot** set up or disable Multifactor Authentication for another user. (covered: integration)
- [ ] A visitor using a password reset link **cannot** change Multifactor Authentication with it. (partially covered: integration)
    - NOTE: A real reset link only arrives by email, so the integration test
      sends a made-up token. It shows the server refuses the change from
      anyone who isn't logged in, but not that a real link is refused too.

#### Reset Password

- [ ] A visitor **can** request a password reset for an email address. (covered: integration)
- [ ] A logged-in user **cannot** request a password reset, for themselves or anyone else. (covered: integration)
- [ ] A visitor **cannot** have more than 10 emails sent to an address in 15 minutes. (covered: integration)
- [ ] A visitor with a valid reset link **can** set a new password for that account.
- [ ] A user logged in as someone else **cannot** use another user's reset link.
