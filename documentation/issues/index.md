# Issue Index

Every open issue, by severity. What an issue is, and how to add one, is in the
[README](README.md).

An issue's severity is how likely a user is to run into it. Those marked
*(question)*, *(feature)* or *(task)* aren't bugs: they're placed by how likely
a user is to run into what they're about.

## Critical

Security vulnerabilities, access and permissions bugs, and bugs on the critical
paths that a user is likely to run into quickly (during or shortly after
registration) or often during normal use.

None here. Security issues are tracked in the infrastructure repository, which
is private, until we decide how to handle them. See the [README](README.md).

## High

Bugs a user is likely to run into through the UI during normal use.

- [GroupPost: Should We Explain That a Post Is Awaiting Approval?](GroupPost/question/should-we-explain-that-a-post-is-awaiting-approval.md) *(question)*
- [GroupSubscription: New Group Subscriptions Are Saved Without a Status](GroupSubscription/bug/new-group-subscriptions-are-saved-without-a-status.md): screen readers say "Group subscription: null" to every new member.
- [Notification: Mentioning No One Real Silences a Group's Subscribers](Notification/bug/mentioning-no-one-real-silences-a-groups-subscribers.md): a typo, or an "@" meant for another site, is enough.
- [Notification: The Notification Menu Covers the Desktop Notifications Question](Notification/bug/notification-menu-covers-the-desktop-notifications-question.md): in any browser that hasn't been asked yet.
- [PostComment: Mentions Added in an Edit Notify No One](PostComment/bug/mentions-added-in-an-edit-notify-no-one.md)
- [List: Opening a Search Resets Its Sort and Page](foundation/list/bug/opening-a-search-resets-its-sort-and-page.md): reloading, or going back to, a list that's been searched.

## Medium

Bugs a user can run into through the UI, but is unlikely to during normal use.

- [Blocklist: The Blocklist Only Shows Its First Page](Blocklist/bug/the-blocklist-only-shows-its-first-page.md): only site admins, once more than 20 domains are blocked.
- [File: An Image That Fails Quickly Can Look Stuck](File/bug/an-image-that-fails-quickly-can-look-stuck.md): only seen now and then, with a corrupted image.
- [GroupMember: Banning a Member Who's Already Banned Fails](GroupMember/bug/banning-a-member-whos-already-banned-fails.md): takes two moderators banning the same member.
- [GroupModeration: Moderators Can't Reverse a Decision in the App](GroupModeration/feature/moderators-cant-reverse-a-decision-in-the-app.md) *(feature)*
- [GroupModeration: Who Should See Why a Post Was Removed?](GroupModeration/question/who-should-see-why-a-post-was-removed.md) *(question)*
- [GroupPost: Should a Pending Post Be Readable by Its Link?](GroupPost/question/should-a-pending-post-be-readable-by-its-link.md) *(question)*
- [PostComment: Comments Made or Deleted at the Same Moment Miscount Activity](PostComment/bug/comments-made-or-deleted-at-the-same-moment-miscount-activity.md): only affects the order of feeds, but it's never corrected.
- [PostComment: Comments of Exactly 5,000 Characters Are Refused](PostComment/bug/comments-of-exactly-5000-characters-are-refused.md): anyone who types until the form stops them.
- [PostComment: Empty Comments Can Be Posted](PostComment/bug/empty-comments-can-be-posted.md)
- [PostComment: Missing Comments and Posts Fail With a Server Error](PostComment/bug/missing-comments-and-posts-fail-with-a-server-error.md): editing a comment after its post is deleted, for one.
- [PostComment: Should a Removed Post's Comments Stay Open?](PostComment/question/should-a-removed-posts-comments-stay-open.md) *(question)*: takes a page that was open before the post was removed.
- [PostComment: Should Commenting Resubscribe Someone Who Unsubscribed?](PostComment/question/should-commenting-resubscribe-someone-who-unsubscribed.md) *(question)*
- [PostComment: Should Group Moderators See Comments From Users Who Block Them?](PostComment/question/should-group-moderators-see-comments-from-users-who-block-them.md) *(question)*
- [PostComment: The Comment Endpoints Hide Blocked Users' Comments From Site Moderators](PostComment/bug/the-comment-endpoints-hide-blocked-users-comments-from-site-moderators.md): only site moderators, when they open the moderation of one.
- [User: Site Moderators Can't Open a Banned User's Profile](User/bug/site-moderators-cant-open-a-banned-users-profile.md)
- [UserRelationship: Friend Requests Sent at the Same Moment Aren't Confirmed](UserRelationship/bug/friend-requests-sent-at-the-same-moment-arent-confirmed.md)
- [Errors: The App Never Says It Can't Reach the Server](foundation/errors/bug/the-app-never-says-it-cant-reach-the-server.md): only when the server can't be reached as the app opens.
- [Mobile: A Failed Live Update Isn't Tried Again](foundation/mobile/bug/a-failed-live-update-isnt-tried-again.md): only in the apps, on a poor connection.
- [Mobile: Capacitor 7 Is Out of Support](foundation/mobile/task/capacitor-7-is-out-of-support.md) *(task)*: a user would only notice if a problem in it went unfixed.
- [Navigation: A Link's # Part Can Crash the Page](foundation/navigation/bug/a-links-hash-can-crash-the-page.md): none of our own links do it.

## Low

Bugs that can only be run into through direct API use, and that a user can't
reach through the UI.

- [Authentication: An Invalid Invitation Token Fails With a Server Error](Authentication/bug/an-invalid-invitation-token-fails-with-a-server-error.md)
- [Contribution: Stored Contribution Amounts Go Stale](Contribution/bug/stored-contribution-amounts-go-stale.md): only affects totals we take from the database, not what a user sees.
- [File: A Cropped Image Shows Uncropped Until a Reload](File/bug/a-cropped-image-shows-uncropped-until-a-reload.md): only when it's an image the page has already shown.
- [File: Some Refused Uploads Stay in `tmp`](File/bug/some-refused-uploads-stay-in-tmp.md): they take up a web pod's disk until it's replaced.
- [Group: Editing a Group Responds Without Its Relations](Group/bug/editing-a-group-responds-without-its-relations.md): the app already has them.
- [GroupSubscription: Getting a Group Subscription by Its ID Always Fails](GroupSubscription/bug/getting-a-group-subscription-by-its-id-always-fails.md): nothing calls it yet.
- [GroupSubscription: Some Group Subscription Changes Fail With a Server Error](GroupSubscription/bug/some-group-subscription-changes-fail-with-a-server-error.md)
- [Post: Should Removed Posts and Comments Stay Readable?](Post/question/should-removed-posts-and-comments-stay-readable.md) *(question)*: the app hides them, but the API still sends them.
- [PostComment: A Post's Comments Aren't Paged, but Say They Are](PostComment/bug/a-posts-comments-arent-paged-but-say-they-are.md): nothing in the app uses it.
- [PostComment: Malformed IDs Fail With a Server Error](PostComment/bug/malformed-ids-fail-with-a-server-error.md)
- [PostComment: No One Is Told When a Group Moderator Deletes Their Comment](PostComment/bug/no-one-is-told-when-a-group-moderator-deletes-their-comment.md)
- [PostComment: Should Creating a Comment Refuse Fields the User Can't Set?](PostComment/question/should-creating-a-comment-refuse-fields-the-user-cant-set.md) *(question)*
- [PostComment: Some Invalid Comments Fail With a Server Error](PostComment/bug/some-invalid-comments-fail-with-a-server-error.md)
- [PostSubscription: Getting a Post Subscription by Its ID Always Fails](PostSubscription/bug/getting-a-post-subscription-by-its-id-always-fails.md): nothing reaches it yet.
- [PostSubscription: Subscribing to a Malformed Post ID Fails With a Server Error](PostSubscription/bug/subscribing-to-a-malformed-post-id-fails-with-a-server-error.md)
- [User: Users With a Removed Profile Are Missing From Their Own User List](User/bug/users-with-a-removed-profile-are-missing-from-their-own-user-list.md)
- [Build: Changing an Import Can Stop the Dev Server](foundation/build/bug/changing-an-import-can-stop-the-dev-server.md): only in development.
- [Build: Moving to Babel 8 Waits on Jest](foundation/build/task/moving-to-babel-8-waits-on-jest.md) *(task)*: a user sees nothing.
- [Events: Job Subscriptions Outlive Their Connections](foundation/events/bug/job-subscriptions-outlive-their-connections.md): only takes up memory and logs errors, and a user never sees it.
- [Mobile: Generating Icons Stops at the Web Icons](foundation/mobile/bug/generating-icons-stops-at-the-web-icons.md): a user sees nothing.
- [Mobile: Pull to Refresh Listeners Outlive Their Pages on iOS](foundation/mobile/bug/pull-to-refresh-listeners-outlive-their-pages-on-ios.md): a user sees nothing.
- [Mobile: The Apps Send Usage Statistics to Capgo](foundation/mobile/task/the-apps-send-usage-statistics-to-capgo.md) *(task)*: a user sees nothing, and it's in the Privacy Statement.
- [Session: The Session Fork's Tests Don't Run](foundation/session/bug/the-session-forks-tests-dont-run.md): only matters when the fork changes.
- [Validation: Malformed IDs Fail With a Server Error](foundation/validation/bug/malformed-ids-fail-with-a-server-error.md)
