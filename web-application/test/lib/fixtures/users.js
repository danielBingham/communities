/******************************************************************************
 *
 *  Communities -- Non-profit, cooperative social media
 *  Copyright (C) 2022 - 2024 Daniel Bingham
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU Affero General Public License as published
 *  by the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU Affero General Public License for more details.
 *
 *  You should have received a copy of the GNU Affero General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 ******************************************************************************/

/******************************************************************************
 * User Fixtures for use in the integration and end-to-end test suites
 *
 * The users the tests log in as. Each test run creates them all when it
 * starts and deletes them when it ends (../setup.js), through the web
 * application's test-only POST /test/user and DELETE /test/user/:id. Nothing
 * is seeded ahead of time, and no password is kept here: each run generates
 * its own.
 *
 * So each entry only describes the account. The run adds the rest, which
 * tests read with getFixture(key) from ./index.js (loginAs(key) in
 * ../authentication.js, and openAs(key) in test/e2e/lib/browser.js, return it
 * too):
 *
 *   id         from POST /test/user
 *   username   test-<run>-<key>
 *   email      communities-test-<run>-<n>@mailinator.com, n being the
 *              entry's position. The keys stay out of the address because
 *              Mailinator hard-bounced communities-test-user-site-admin@.
 *   password   random, for this run only (none for an invited user)
 *
 * Unless an entry says otherwise, each one is a confirmed account with the
 * site role 'user', only web notifications (no email, desktop or mobile),
 * 'info' and 'announcement' posts hidden from its feed (so we have a blank
 * slate for post testing), and no notices seen, like a new account.
 *
 * An entry says otherwise with:
 *
 *   status          'unconfirmed', 'invited' or 'banned'
 *   siteRole        'moderator' or 'admin'
 *   siteModeration  a moderation of its profile: { status, flaggedBy }, where
 *                   flaggedBy is an earlier entry's key
 *   multifactor     'enabled': with a TOTP secret and ten recovery codes,
 *                   which the run keeps as multifactorSecret and recoveryCodes
 *   notices         the notices it has already seen: { termsOfService,
 *                   welcomeNotice }, each true or false. The API doesn't care,
 *                   but in a browser a user who hasn't accepted the Terms of
 *                   Service is sent to do that before anything else, and one
 *                   who hasn't seen the welcome notice gets it as a modal over
 *                   whatever page they open. Every account the end-to-end
 *                   tests log in as needs NOTICES_SEEN.
 *
 * Every run starts from fresh accounts, so nothing a previous run did to
 * them (failed login attempts, privacy settings, profile pictures) carries
 * over.
 * ****************************************************************************/

// An established account's notices: it has accepted the Terms of Service and
// closed the welcome notice, so a browser goes straight to the page it opens.
const NOTICES_SEEN = { termsOfService: true, welcomeNotice: true }

const dictionary = {
  // ==========================================================================
  // user1 - A standard user
  // ==========================================================================
  'user1': {
    name: 'Test User1',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user2 - A standard user
  // ==========================================================================
  'user2': {
    name: 'Test User2',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user3 - A standard user
  // ==========================================================================
  'user3': {
    name: 'Test User3',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user4 - A standard user
  // ==========================================================================
  'user4': {
    name: 'Test User4',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user5 - A standard user
  //
  // Role in the GroupPost read suite: a PARENT-group moderator only -- added as
  // a moderator of top-level groups but never a member of their subgroups.
  // ==========================================================================
  'user5': {
    name: 'Test User5',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user6 - A standard user
  //
  // Role in the GroupPost read suite: a PARENT-group member only -- added as a
  // plain member of top-level groups but never a member of their subgroups.
  // ==========================================================================
  'user6': {
    name: 'Test User6',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user7 - A standard user
  //
  // Role in the GroupPost read suite: a NON-member of every group.  Also
  // borrowed transiently by the banned-member cases (added, banned, then
  // removed within a single test).
  // ==========================================================================
  'user7': {
    name: 'Test User7',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user8 - A standard user
  //
  // Role in the GroupPost read suite: an INVITED (pending) member of a subgroup
  // who is NOT a member of the parent group.
  // ==========================================================================
  'user8': {
    name: 'Test User8',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user9 - A standard user
  //
  // Role in the GroupPost read suite: an INVITED (pending) member of a subgroup
  // who IS also a member of the parent group -- the case that distinguishes the
  // "-open" subgroup types (can view via the parent) from the others.
  // ==========================================================================
  'user9': {
    name: 'Test User9',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user-banned -- A dedicated *banned* user.
  // ==========================================================================
  'user-banned': {
    name: 'Test User Banned',
    status: 'banned',
  },

  // ==========================================================================
  // user-mfa -- A user with multi-factor authentication ENABLED.
  //
  // POST /test/user enrolls it as if it had set up an authenticator app: a
  // TOTP secret and ten recovery codes, which the run keeps with the fixture.
  // Logging in with the password alone stops at the pending step;
  // patchAuthentication.spec.js finishes it with a generated token or a
  // recovery code.
  // ==========================================================================
  'user-mfa': {
    name: 'Test User MFA',
    multifactor: 'enabled',
  },

  // ==========================================================================
  // user-lockout -- A DEDICATED account for the login lockout test.
  //
  // Why a dedicated user: the lockout test intentionally exhausts the failed
  // login attempt counter (10+ failures within 15 minutes). Once locked,
  // AuthenticationService rejects *even the correct password* with a 429 for
  // the next 15 minutes -- there is no API to clear it early. Isolating this
  // to its own account keeps other users usable by every other test.
  //
  // The account is left LOCKED once the test has run.  Nothing else depends on
  // it being unlocked, and the run deletes it at the end.
  //
  // The end-to-end log in tests lock it out through the login page, in runs of
  // their own.
  // ==========================================================================
  'user-lockout': {
    name: 'Test User Lockout',
  },

  // ==========================================================================
  // user-unconfirmed -- A user who has registered but has NOT confirmed their
  // email address, so their `status` is still 'unconfirmed'.
  //
  // Why this account exists: PermissionService.can() refuses every action for
  // any user whose status is not exactly 'confirmed'.  A *banned* user can
  // never reach that guard through the API (AuthenticationService rejects them
  // at login, so they can't get a session), but an *unconfirmed* user CAN --
  // only 'banned' is checked during authentication.  This fixture is what makes
  // the `status !== 'confirmed'` branch of can() reachable from an integration
  // test.
  //
  // It has to stay unconfirmed -- confirming it would silently turn the tests
  // that use it into duplicates of the ordinary confirmed-user cases.
  // ==========================================================================
  'user-unconfirmed': {
    name: 'Test User Unconfirmed',
    status: 'unconfirmed',
  },

  // ==========================================================================
  // user-privacy -- The PROFILE OWNER whose privacy configuration is mutated by
  // the getUserRelationships permission suite.
  //
  // Why a dedicated user: GET /user/:userId/relationships gates on the profile
  // owner's OWN `privacy__view_friends` setting.  Exercising that matrix means
  // flipping the value repeatedly, and a test that fails partway can leave the
  // account on a non-default setting.  Doing that to user1 would quietly change
  // the behaviour of every other suite that uses them, so the mutation is
  // isolated to this account instead.
  //
  // The suite restores the original value after each group; the next run
  // starts from a fresh account anyway.
  //
  // The Update User end-to-end tests change its privacy settings through the
  // UI for the same reason, so it has seen the notices a browser needs.
  // ==========================================================================
  'user-privacy': {
    name: 'Test User Privacy',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user-site-moderator -- A SITE MODERATOR.
  // ==========================================================================
  'user-site-moderator': {
    name: 'Test User Site Moderator',
    siteRole: 'moderator',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user-site-admin -- A SITE ADMIN.
  //
  // Distinct from 'user-site-moderator': several endpoints separate the
  // 'moderator' site role from 'admin'/'superadmin'.  In particular
  // `GET /users?admin=true` -- the only way to look up a banned or invited
  // user -- is refused with a 403 for a mere 'moderator'.  The getUser suite
  // uses this account to resolve the ids of fixtures that cannot log in.
  // ==========================================================================
  'user-site-admin': {
    name: 'Test User Site Admin',
    siteRole: 'admin',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // user-invited -- A user with status 'invited' who has never accepted.
  //
  // `GET /user/:id` filters on `users.status != 'invited'`, so this account
  // must exist in the invited state permanently.  It CANNOT log in (an invited
  // user has no password set), so it is only ever a *target* in tests; its id
  // comes from POST /test/user.
  //
  // A real invited user hasn't chosen a name or username yet.  This one has
  // both, like every fixture.
  // ==========================================================================
  'user-invited': {
    name: 'Test User Invited',
    status: 'invited',
  },

  // ==========================================================================
  // user-flagged -- A user whose profile carries a FLAGGED (but not rejected)
  // SiteModeration.
  //
  // The control case for the site-moderation branch of `GET /user/:id`: only a
  // moderation with status 'rejected' hides a profile, so this account must
  // remain fully visible to everyone.
  //
  // POST /test/user creates the moderation along with the account rather
  // than the tests going through the API, because SiteModeration has no
  // DELETE endpoint (it returns 501).  Deleting the account at the end of the
  // run deletes the moderation with it.
  // ==========================================================================
  'user-flagged': {
    name: 'Test User Flagged',
    siteModeration: { status: 'flagged', flaggedBy: 'user1' },
  },

  // ==========================================================================
  // user-rejected -- A user whose profile has been REJECTED by site
  // moderators.
  //
  // `GET /user/:id` answers 403 'not-authorized' for anyone but the user
  // themselves and site moderators.  The account is still 'confirmed', so
  // unlike the banned fixture it CAN log in -- which is how the suite learns
  // its id (a rejected profile is filtered out of `GET /users` for every
  // caller, admins included, by the feat-408 clause in parseQuery()).
  //
  // Created along with the account for the same reason as 'user-flagged':
  // SiteModeration cannot be deleted through the API.
  //
  // NOTE: these tests only run when the `feat-408-flag-profiles-and-groups`
  // feature flag is enabled; they skip themselves otherwise.
  // ==========================================================================
  'user-rejected': {
    name: 'Test User Rejected',
    siteModeration: { status: 'rejected', flaggedBy: 'user1' },
  },

  // ==========================================================================
  // Accounts the User tests change for good
  //
  // The User tests delete these, ban them, or change their passwords, emails,
  // Multifactor Authentication, profiles or settings. Those changes would
  // break any other test that logged in as them, or relied on how they were,
  // so each is for the test (or the few tests, which set it up as they need
  // it) it's named for.
  //
  // A test that deletes its account leaves nothing for the run to delete:
  // ../setup.js skips a fixture that's already gone.
  // ==========================================================================

  // Deleted by the end-to-end Delete User Smoke Test, from the Danger Zone.
  'user-delete': {
    name: 'Test User Delete',
    notices: NOTICES_SEEN,
  },

  // Deleted from the Danger Zone with Multifactor Authentication enabled.
  'user-delete-mfa': {
    name: 'Test User Delete MFA',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // Deleted after posting, commenting, reacting, making a friend and joining
  // a group, to check that everything it made goes with it.
  'user-delete-content': {
    name: 'Test User Delete Content',
    notices: NOTICES_SEEN,
  },

  // Deleted after joining and posting in a group, to check that the group's
  // totals no longer count it.
  'user-delete-member': {
    name: 'Test User Delete Member',
    notices: NOTICES_SEEN,
  },

  // Deleted by the site admin, from the admin user list.
  'user-delete-by-admin': {
    name: 'Test User Delete By Admin',
    notices: NOTICES_SEEN,
  },

  // The DELETE /user/:id integration tests' accounts.
  //
  // Deletes its account after joining and posting in groups, to check that
  // the groups' totals no longer count it.
  'user-delete-api-member': {
    name: 'Test User Delete API Member',
  },
  // Deletes its own account.
  'user-delete-api-self': {
    name: 'Test User Delete API Self',
  },
  // Deleted by the site admin while logged in.
  'user-delete-api-by-admin': {
    name: 'Test User Delete API By Admin',
  },
  // Banned by the site admin, then tries to delete its account.
  'user-delete-api-banned': {
    name: 'Test User Delete API Banned',
  },
  // The account the other tests try, and fail, to delete.
  'user-delete-api-target': {
    name: 'Test User Delete API Target',
  },

  // The PATCH /user/:id integration tests' accounts.
  //
  // Updates its own profile and settings, and tries to change its username,
  // email and password in ways the server refuses.
  'user-update-api': {
    name: 'Test User Update API',
  },
  // The account other users try, and fail, to update, and the site admin
  // updates.
  'user-update-api-target': {
    name: 'Test User Update API Target',
  },
  // Banned by the site admin.
  'user-update-api-banned': {
    name: 'Test User Update API Banned',
  },
  // Hasn't confirmed its email, and tries to confirm itself by setting its
  // status.
  'user-update-api-unconfirmed': {
    name: 'Test User Update API Unconfirmed',
    status: 'unconfirmed',
  },
  // Changes its email, and is left waiting to confirm the new one: an email
  // like this one's, so the run can still delete it.
  'user-update-api-email': {
    name: 'Test User Update API Email',
  },
  // Changes its password while logged in twice.
  'user-update-api-password': {
    name: 'Test User Update API Password',
  },
  // Sets up Multifactor Authentication, then disables it.
  'user-update-api-mfa': {
    name: 'Test User Update API MFA',
  },
  // The account the site admin, and a visitor with a password reset token,
  // try to change the Multifactor Authentication of.
  'user-update-api-mfa-target': {
    name: 'Test User Update API MFA Target',
    multifactor: 'enabled',
  },

  // Changes its name, profile image and "About You".
  'user-profile': {
    name: 'Test User Profile',
    notices: NOTICES_SEEN,
  },

  // Changes its notification settings, which the tests set up through the
  // API before each one.
  'user-notifications': {
    name: 'Test User Notifications',
    notices: NOTICES_SEEN,
  },

  // Turns Info and Announcement posts on and off.
  'user-preferences': {
    name: 'Test User Preferences',
    notices: NOTICES_SEEN,
  },

  // Changes its email, and is left waiting to confirm the new one: an email
  // like this one's, so the run can still delete it.
  'user-change-email': {
    name: 'Test User Change Email',
    notices: NOTICES_SEEN,
  },

  // Changes its password.
  'user-change-password': {
    name: 'Test User Change Password',
    notices: NOTICES_SEEN,
  },

  // Changes its password in one window while logged in in another.
  'user-change-password-sessions': {
    name: 'Test User Change Password Sessions',
    notices: NOTICES_SEEN,
  },

  // Changes its password with Multifactor Authentication enabled.
  'user-mfa-password': {
    name: 'Test User MFA Password',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // Each sets up Multifactor Authentication through the UI, from a secret
  // the test reads off the page.
  'user-mfa-enable': {
    name: 'Test User MFA Enable',
    notices: NOTICES_SEEN,
  },
  'user-mfa-leak': {
    name: 'Test User MFA Leak',
    notices: NOTICES_SEEN,
  },
  'user-mfa-manual': {
    name: 'Test User MFA Manual',
    notices: NOTICES_SEEN,
  },
  'user-mfa-cancel': {
    name: 'Test User MFA Cancel',
    notices: NOTICES_SEEN,
  },
  'user-mfa-refresh': {
    name: 'Test User MFA Refresh',
    notices: NOTICES_SEEN,
  },
  'user-mfa-secret-once': {
    name: 'Test User MFA Secret Once',
    notices: NOTICES_SEEN,
  },
  'user-mfa-codes-once': {
    name: 'Test User MFA Codes Once',
    notices: NOTICES_SEEN,
  },
  'user-mfa-codes-refresh': {
    name: 'Test User MFA Codes Refresh',
    notices: NOTICES_SEEN,
  },

  // Disables Multifactor Authentication and sets it up again.
  'user-mfa-reenable': {
    name: 'Test User MFA Reenable',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // Disables Multifactor Authentication.
  'user-mfa-disable': {
    name: 'Test User MFA Disable',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // Hasn't confirmed its email, until the site admin confirms it from the
  // admin user list.
  'user-admin-confirm': {
    name: 'Test User Admin Confirm',
    status: 'unconfirmed',
    notices: NOTICES_SEEN,
  },

  // Banned and unbanned by the site admin, from the admin user list.
  'user-admin-ban': {
    name: 'Test User Admin Ban',
    notices: NOTICES_SEEN,
  },

  // Has accepted the Terms of Service, but hasn't closed the welcome notice.
  'user-welcome': {
    name: 'Test User Welcome',
    notices: { termsOfService: true, welcomeNotice: false },
  },

  // ==========================================================================
  // The end-to-end Authentication tests' accounts
  // ==========================================================================

  // Hasn't accepted the Terms of Service, until it logs in and does.
  'user-terms-of-service': {
    name: 'Test User Terms Of Service',
    notices: { termsOfService: false, welcomeNotice: true },
  },

  // Logs in with Multifactor Authentication. Each test that uses a recovery
  // code up uses one of its own.
  'user-mfa-log-in': {
    name: 'Test User MFA Log In',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // Each enters too many wrong codes, recovery codes, or both, and has to
  // wait before it can log in.
  'user-mfa-limit-codes': {
    name: 'Test User MFA Limit Codes',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },
  'user-mfa-limit-recovery-codes': {
    name: 'Test User MFA Limit Recovery Codes',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },
  'user-mfa-limit-both': {
    name: 'Test User MFA Limit Both',
    multifactor: 'enabled',
    notices: NOTICES_SEEN,
  },

  // ==========================================================================
  // The end-to-end Notification tests' accounts
  //
  // The tests count what's in these users' notification menus, so nothing but
  // the tests named for each may notify them: no friend requests, and no
  // comments from other tests.
  // ==========================================================================

  // Gets the notifications most of the tests send, read and unread.
  'user-notification-menu': {
    name: 'Test User Notification Menu',
    notices: NOTICES_SEEN,
  },

  // Never gets a notification.
  'user-notification-none': {
    name: 'Test User Notification None',
    notices: NOTICES_SEEN,
  },

  // Gets the notifications of a single test, which checks that its menu holds
  // exactly those.
  'user-notification-list': {
    name: 'Test User Notification List',
    notices: NOTICES_SEEN,
  }
}

module.exports = dictionary
