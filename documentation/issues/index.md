# Issue Index

Every open issue, by type: [bugs](#bugs) and [tasks](#tasks) by severity, and
[features](#features) and [questions](#questions) by priority. What an issue
is, and how to add one, is in the [README](README.md).

Security issues aren't here. They're tracked in the infrastructure repository,
which is private, until we decide how to handle them. See the
[README](README.md).

## Bugs

A bug's severity is how likely a user is to run into it.

### Critical

Access and permissions bugs, and bugs on the critical paths that a user is
likely to run into quickly (during or shortly after registration) or often
during normal use.

None at the moment.

### High

Bugs a user is likely to run into through the UI during normal use.

- [Group: A Group's Settings Can Open With Another Group's Draft](bug/Group/a-groups-settings-can-open-with-another-groups-draft.md): leaving a form without cancelling is enough, and saving changes the wrong group.
- [GroupMember: Group Email Invitations Also Send Friend Requests](bug/GroupMember/group-email-invitations-also-send-friend-requests.md)
- [GroupSubscription: New Group Subscriptions Are Saved Without a Status](bug/GroupSubscription/new-group-subscriptions-are-saved-without-a-status.md): screen readers say "Group subscription: null" to every new member.
- [Notification: A Mention in a Group You Follow Notifies You Twice](bug/Notification/a-mention-in-a-group-you-follow-notifies-you-twice.md): anyone who follows every post in a group.
- [Notification: Mentioning No One Real Silences a Group's Subscribers](bug/Notification/mentioning-no-one-real-silences-a-groups-subscribers.md): a typo, or an "@" meant for another site, is enough.
- [Notification: The Notification Menu Covers the Desktop Notifications Question](bug/Notification/notification-menu-covers-the-desktop-notifications-question.md): in any browser that hasn't been asked yet.
- [Post: Deleting a Post From Its Own Page Leaves It Blank](bug/Post/deleting-a-post-from-its-own-page-leaves-it-blank.md)
- [Post: Mention Suggestions Include Yourself](bug/Post/mention-suggestions-include-yourself.md): in every group.
- [Post: Sharing a Post From a Profile Goes Back to the Profile](bug/Post/sharing-a-post-from-a-profile-goes-back-to-the-profile.md)
- [PostComment: An Unfinished Comment Takes the Focus When the App Opens](bug/PostComment/an-unfinished-comment-takes-the-focus-when-the-app-opens.md)
- [PostComment: Mentions Added in an Edit Notify No One](bug/PostComment/mentions-added-in-an-edit-notify-no-one.md)
- [User: A Space Around an Email Makes It Invalid](bug/User/a-space-around-an-email-makes-it-invalid.md): on the way into the app, and phone keyboards often add the space.
- [User: Email Invitations Report Errors Badly](bug/User/email-invitations-report-errors-badly.md): a comma after the last email is enough.
- [Feeds: The Feed Menu Opens the Wrong Parts](bug/foundation/feeds/the-feed-menu-opens-the-wrong-parts.md)
- [Layout: The App Still Says It's in Beta](bug/foundation/layout/the-app-still-says-its-in-beta.md): on every page.
- [List: Going Back to a List Loses Your Place](bug/foundation/list/going-back-to-a-list-loses-your-place.md)
- [List: Opening a Search Resets Its Sort and Page](bug/foundation/list/opening-a-search-resets-its-sort-and-page.md): reloading, or going back to, a list that's been searched.
- [Mobile: Android's Back Button Doesn't Close the App](bug/foundation/mobile/androids-back-button-doesnt-close-the-app.md): only in the Android app.
- [Modal: Dialogs Ignore Escape and Let the Focus Out](bug/foundation/modal/dialogs-ignore-escape-and-let-the-focus-out.md): everyone who presses Escape, and keyboard users most of all.

### Medium

Bugs a user can run into through the UI, but is unlikely to during normal use.

- [Blocklist: The Blocklist Only Shows Its First Page](bug/Blocklist/the-blocklist-only-shows-its-first-page.md): only site admins, once more than 20 domains are blocked.
- [File: An Image That Fails Quickly Can Look Stuck](bug/File/an-image-that-fails-quickly-can-look-stuck.md): only seen now and then, with a corrupted image.
- [Group: Cancelling a New Subgroup Goes to the Groups Page](bug/Group/cancelling-a-new-subgroup-goes-to-the-groups-page.md)
- [Group: Deleting an Account Can Leave a Group Without an Admin](bug/Group/deleting-an-account-can-leave-a-group-without-an-admin.md)
- [Group: Members of a Hidden Group's Subgroup Can't See Its Parent](bug/Group/members-of-a-hidden-groups-subgroup-cant-see-its-parent.md): only people who are in the subgroup and not the parent.
- [Group: Using a Deleted Group's Page Fails With a Server Error](bug/Group/using-a-deleted-groups-page-fails-with-a-server-error.md): takes someone with the page open as its admin deletes it.
- [GroupMember: An Invitation and a Request to Join Don't Match Up](bug/GroupMember/an-invitation-and-a-request-to-join-dont-match-up.md): takes a page that was open before the other one happened, or an invitation by email.
- [GroupMember: Banning a Member Who's Already Banned Fails](bug/GroupMember/banning-a-member-whos-already-banned-fails.md): takes two moderators banning the same member.
- [GroupPost: Group Moderators Can't See Posts by Someone Who Blocked Them](bug/GroupPost/group-moderators-cant-see-posts-by-someone-who-blocked-them.md): only its moderators, and only when a member has blocked them.
- [Post: A Link Cut Off by "Show More" Goes to the Wrong Page](bug/Post/a-link-cut-off-by-show-more-goes-to-the-wrong-page.md): takes a link or a mention across the 1,000th character of a long post.
- [PostComment: Comments Made or Deleted at the Same Moment Miscount Activity](bug/PostComment/comments-made-or-deleted-at-the-same-moment-miscount-activity.md): only affects the order of feeds, but it's never corrected.
- [PostComment: Comments of Exactly 5,000 Characters Are Refused](bug/PostComment/comments-of-exactly-5000-characters-are-refused.md): anyone who types until the form stops them.
- [PostComment: Empty Comments Can Be Posted](bug/PostComment/empty-comments-can-be-posted.md)
- [PostComment: Missing Comments and Posts Fail With a Server Error](bug/PostComment/missing-comments-and-posts-fail-with-a-server-error.md): editing a comment after its post is deleted, for one.
- [PostComment: The Comment Endpoints Hide Blocked Users' Comments From Site Moderators](bug/PostComment/the-comment-endpoints-hide-blocked-users-comments-from-site-moderators.md): only site moderators, when they open the moderation of one.
- [SiteModeration: Site Moderators Can't Moderate From a Post](bug/SiteModeration/site-moderators-cant-moderate-from-a-post.md): only site moderators, who can use the queue instead.
- [User: A Mistyped New Email Locks Someone Out](bug/User/a-mistyped-new-email-locks-someone-out.md): only if they mistype it, but then they need our help.
- [User: Inviting Someone Who's Already Here Says Nothing](bug/User/inviting-someone-whos-already-here-says-nothing.md)
- [User: Site Moderators Can't Open a Banned User's Profile](bug/User/site-moderators-cant-open-a-banned-users-profile.md)
- [User: Some Refused Emails Are Reported as Server Errors](bug/User/some-refused-emails-are-reported-as-server-errors.md): takes an address that passes our validation but not Postmark's.
- [UserRelationship: Accepting a Canceled Friend Request Says Nothing](bug/UserRelationship/accepting-a-canceled-friend-request-says-nothing.md): takes the sender canceling while the other has it open.
- [UserRelationship: Friend Requests Sent at the Same Moment Aren't Confirmed](bug/UserRelationship/friend-requests-sent-at-the-same-moment-arent-confirmed.md)
- [Errors: The App Never Says It Can't Reach the Server](bug/foundation/errors/the-app-never-says-it-cant-reach-the-server.md): only when the server can't be reached as the app opens.
- [Layout: Pages Are Wider Than the Smallest Phones](bug/foundation/layout/pages-are-wider-than-the-smallest-phones.md): only screens narrower than 360 pixels.
- [Mobile: A Failed Live Update Isn't Tried Again](bug/foundation/mobile/a-failed-live-update-isnt-tried-again.md): only in the apps, on a poor connection.

### Low

Bugs that can only be run into through direct API use, and that a user can't
reach through the UI.

- [Authentication: An Invalid Invitation Token Fails With a Server Error](bug/Authentication/an-invalid-invitation-token-fails-with-a-server-error.md)
- [Contribution: Stored Contribution Amounts Go Stale](bug/Contribution/stored-contribution-amounts-go-stale.md): only affects totals we take from the database, not what a user sees.
- [File: A Cropped Image Shows Uncropped Until a Reload](bug/File/a-cropped-image-shows-uncropped-until-a-reload.md): only when it's an image the page has already shown.
- [File: Some Refused Uploads Stay in `tmp`](bug/File/some-refused-uploads-stay-in-tmp.md): they take up a web pod's disk until it's replaced.
- [Group: Editing a Group Responds Without Its Relations](bug/Group/editing-a-group-responds-without-its-relations.md): the app already has them.
- [GroupMember: A Pending or Banned Member's Role Can Be Changed](bug/GroupMember/a-pending-or-banned-members-role-can-be-changed.md)
- [GroupSubscription: Getting a Group Subscription by Its ID Always Fails](bug/GroupSubscription/getting-a-group-subscription-by-its-id-always-fails.md): nothing calls it yet.
- [GroupSubscription: Some Group Subscription Changes Fail With a Server Error](bug/GroupSubscription/some-group-subscription-changes-fail-with-a-server-error.md)
- [PostComment: A Post's Comments Aren't Paged, but Say They Are](bug/PostComment/a-posts-comments-arent-paged-but-say-they-are.md): nothing in the app uses it.
- [PostComment: Malformed IDs Fail With a Server Error](bug/PostComment/malformed-ids-fail-with-a-server-error.md)
- [PostComment: No One Is Told When a Group Moderator Deletes Their Comment](bug/PostComment/no-one-is-told-when-a-group-moderator-deletes-their-comment.md)
- [PostComment: Some Invalid Comments Fail With a Server Error](bug/PostComment/some-invalid-comments-fail-with-a-server-error.md)
- [PostSubscription: Getting a Post Subscription by Its ID Always Fails](bug/PostSubscription/getting-a-post-subscription-by-its-id-always-fails.md): nothing reaches it yet.
- [PostSubscription: Subscribing to a Malformed Post ID Fails With a Server Error](bug/PostSubscription/subscribing-to-a-malformed-post-id-fails-with-a-server-error.md)
- [User: Users With a Removed Profile Are Missing From Their Own User List](bug/User/users-with-a-removed-profile-are-missing-from-their-own-user-list.md)
- [Build: Changing an Import Can Stop the Dev Server](bug/foundation/build/changing-an-import-can-stop-the-dev-server.md): only in development.
- [Events: Job Subscriptions Outlive Their Connections](bug/foundation/events/job-subscriptions-outlive-their-connections.md): only takes up memory and logs errors, and a user never sees it.
- [Mobile: Generating Icons Stops at the Web Icons](bug/foundation/mobile/generating-icons-stops-at-the-web-icons.md): a user sees nothing.
- [Mobile: Pull to Refresh Listeners Outlive Their Pages on iOS](bug/foundation/mobile/pull-to-refresh-listeners-outlive-their-pages-on-ios.md): a user sees nothing.
- [Session: The Session Fork's Tests Don't Run](bug/foundation/session/the-session-forks-tests-dont-run.md): only matters when the fork changes.
- [Validation: Malformed IDs Fail With a Server Error](bug/foundation/validation/malformed-ids-fail-with-a-server-error.md)

## Tasks

Work that isn't a bug or a feature, by how likely a user is to run into what
it's about.

### Medium

- [Authentication: We Keep a Device Identifier We Don't Use](task/Authentication/we-keep-a-device-identifier-we-dont-use.md): a user sees nothing, but it's about them.
- [Mobile: Capacitor 7 Is Out of Support](task/foundation/mobile/capacitor-7-is-out-of-support.md): a user would only notice if a problem in it went unfixed.

### Low

- [Build: Moving to Babel 8 Waits on Jest](task/foundation/build/moving-to-babel-8-waits-on-jest.md): a user sees nothing.
- [Authentication: Unused Multifactor Attempt Columns](task/Authentication/unused-multifactor-attempt-columns.md): a user sees nothing.
- [Mobile: The Apps Send Usage Statistics to Capgo](task/foundation/mobile/the-apps-send-usage-statistics-to-capgo.md): a user sees nothing, and it's in the Privacy Statement.

## Features

Things we could build, or change.

### Unprioritized

- [Authentication: Keep People Logged In While They Use the Site](feature/Authentication/keep-people-logged-in-while-they-use-the-site.md)
- [Authentication: Log In With a Username](feature/Authentication/log-in-with-a-username.md)
- [Event: Events](feature/Event/events.md)
- [File: Alt Text for Images and Videos](feature/File/alt-text-for-images-and-videos.md)
- [File: Clean Up Orphaned Files](feature/File/clean-up-orphaned-files.md)
- [File: Download an Image at Its Full Size](feature/File/download-an-images-full-size.md)
- [File: GIFs](feature/File/gifs.md)
- [Group: Ask People Questions When They Join](feature/Group/ask-people-questions-when-they-join.md)
- [Group: Invite People to a Group With a Link](feature/Group/invite-people-to-a-group-with-a-link.md)
- [Group: Make Subgroups Look Like Part of Their Group](feature/Group/make-subgroups-look-like-part-of-their-group.md)
- [GroupMember: Let Admins Step Down to Moderator](feature/GroupMember/let-admins-step-down-to-moderator.md)
- [GroupModeration: Approve and Reject Buttons on Posts](feature/GroupModeration/approve-and-reject-buttons-on-posts.md)
- [GroupModeration: Moderators Can't Reverse a Decision in the App](feature/GroupModeration/moderators-cant-reverse-a-decision-in-the-app.md)
- [GroupPost: Stop Edits by People Who Can No Longer Post](feature/GroupPost/stop-edits-by-people-who-can-no-longer-post.md)
- [LinkPreview: Refresh a Link Preview](feature/LinkPreview/refresh-a-link-preview.md)
- [Marketplace: Marketplace](feature/Marketplace/marketplace.md)
- [Message: Direct Messages](feature/Message/direct-messages.md)
- [News: Post News to the Platform Too](feature/News/post-news-to-the-platform-too.md)
- [Post: Add Images by Pasting or Dropping Them](feature/Post/add-images-by-pasting-or-dropping-them.md)
- [Post: Bold and Italic Text](feature/Post/bold-and-italic-text.md)
- [Post: Hide a Post From Your Feed](feature/Post/hide-a-post-from-your-feed.md)
- [Post: Search Posts](feature/Post/search-posts.md)
- [Post: Show That a Post Has an Unsaved Edit](feature/Post/show-that-a-post-has-an-unsaved-edit.md)
- [Post: Show That a Shared Post Was Deleted](feature/Post/show-that-a-shared-post-was-deleted.md)
- [Post: Tags](feature/Post/tags.md)
- [PostComment: Images in Comments](feature/PostComment/images-in-comments.md)
- [SiteModeration: Discuss a Moderation Decision](feature/SiteModeration/discuss-a-moderation-decision.md)
- [SiteModeration: Hide Flagged Content Until It's Reviewed](feature/SiteModeration/hide-flagged-content-until-its-reviewed.md)
- [User: Keep the Profile Form's Buttons in View](feature/User/keep-the-profile-forms-buttons-in-view.md)
- [User: Know When an Email Is Confirmed Somewhere Else](feature/User/know-when-an-email-is-confirmed-somewhere-else.md)
- [User: More on a Profile](feature/User/more-on-a-profile.md)
- [User: Public Profiles](feature/User/public-profiles.md)
- [User: Search for People by Location](feature/User/search-for-people-by-location.md)
- [User: Set Your Location](feature/User/set-your-location.md)
- [User: Start Over From the Email Confirmation Page](feature/User/start-over-from-the-email-confirmation-page.md)
- [UserRelationship: Invite Friends With a Link](feature/UserRelationship/invite-friends-with-a-link.md)
- [Caching: Fewer Spinners and Requests](feature/foundation/caching/fewer-spinners-and-requests.md)
- [Email: Styled Emails](feature/foundation/email/styled-emails.md)
- [Feeds: Choose How Feeds Are Sorted](feature/foundation/feeds/choose-how-feeds-are-sorted.md)
- [Feeds: Feeds for Places](feature/foundation/feeds/feeds-for-places.md)
- [Feeds: Go to a Group From the Feed Menu](feature/foundation/feeds/go-to-a-group-from-the-feed-menu.md)
- [Feeds: Remember the Feed You Chose](feature/foundation/feeds/remember-the-feed-you-chose.md)
- [Maintenance: Maintenance Mode](feature/foundation/maintenance/maintenance-mode.md)
- [Navigation: Mobile Menus](feature/foundation/navigation/mobile-menus.md)
- [Navigation: Mobile Navigation](feature/foundation/navigation/mobile-navigation.md)
- [Theme: Choose a Color Scheme](feature/foundation/theme/choose-a-color-scheme.md)
- [Translation: Translate Posts and Profiles](feature/foundation/translation/translate-posts.md)

## Questions

Things to decide.

### Unprioritized

- [Group: Should a Group's Privacy Be Changeable?](question/Group/should-a-groups-privacy-be-changeable.md)
- [Group: What Should a Group's Sidebar Say?](question/Group/what-should-a-groups-sidebar-say.md)
- [GroupModeration: Who Should See Why a Post Was Removed?](question/GroupModeration/who-should-see-why-a-post-was-removed.md)
- [GroupPost: Should a Pending Post Be Readable by Its Link?](question/GroupPost/should-a-pending-post-be-readable-by-its-link.md)
- [GroupPost: Should We Explain That a Post Is Awaiting Approval?](question/GroupPost/should-we-explain-that-a-post-is-awaiting-approval.md)
- [Post: Should Mentioning Someone Subscribe Them to the Post?](question/Post/should-mentioning-someone-subscribe-them-to-the-post.md)
- [Post: Should Removed Posts and Comments Stay Readable?](question/Post/should-removed-posts-and-comments-stay-readable.md): the app hides them, but the API still sends them.
- [PostComment: Should a Removed Post's Comments Stay Open?](question/PostComment/should-a-removed-posts-comments-stay-open.md): takes a page that was open before the post was removed.
- [PostComment: Should Commenting Resubscribe Someone Who Unsubscribed?](question/PostComment/should-commenting-resubscribe-someone-who-unsubscribed.md)
- [PostComment: Should Comments Have Threads?](question/PostComment/should-comments-have-threads.md)
- [PostComment: Should Creating a Comment Refuse Fields the User Can't Set?](question/PostComment/should-creating-a-comment-refuse-fields-the-user-cant-set.md)
- [PostComment: Should Group Moderators See Comments From Users Who Block Them?](question/PostComment/should-group-moderators-see-comments-from-users-who-block-them.md)
- [PostReaction: Which Reactions Should There Be?](question/PostReaction/which-reactions-should-there-be.md)
- [Mobile: Does Apple's Lockdown Mode Break Anything Else?](question/foundation/mobile/does-apples-lockdown-mode-break-anything-else.md)
