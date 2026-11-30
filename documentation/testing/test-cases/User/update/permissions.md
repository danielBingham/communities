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

- [ ] An unauthenticated visitor **cannot** update a user.
- [ ] A user **can** update their own profile and settings.
- [ ] A user **cannot** update another user.
- [ ] A site moderator **cannot** update another user.
- [ ] A site admin **can** update another user, including their status (for example, to ban them).
- [ ] A site admin **cannot** change another user's username.

#### Account fields

- [ ] A user **cannot** change their own username.
- [ ] A user **cannot** change their own status.
- [ ] A user **can** change their email or password after re-entering their current password.
- [ ] A user **cannot** change their email or password without re-entering their current password.

#### Multifactor Authentication

- [ ] A user **can** set up or disable Multifactor Authentication for themselves.
- [ ] A site admin **cannot** set up or disable Multifactor Authentication for another user.
- [ ] A visitor using a password reset link **cannot** change Multifactor Authentication with it.

#### Reset Password

- [ ] Anyone **can** request a password reset for an email address.
- [ ] A visitor with a valid reset link **can** set a new password for that account.
- [ ] A user logged in as someone else **cannot** use another user's reset link.
