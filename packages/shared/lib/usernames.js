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

/**
 * Words nobody can register as their username, in lowercase.
 *
 * Profiles live at the root of the site (`/:slug` in the client's `App.js`),
 * beside its other pages, and the other pages win.  So a user named after one
 * of them would have a profile nobody could reach.  That goes for pages we
 * haven't built yet, too, so we keep the names we might want for them.  And
 * we keep the names someone could use to pass themselves off as us.
 *
 * When you add a page or a server path at the root of the site, add its first
 * segment here, or move it up from the future features.
 * `web-application/test/unit/client/reservedUsernames.spec.js` fails if a page
 * in `App.js` is missing.
 *
 * Only exact matches are reserved: `support` is, `support-team` isn't.
 */
const RESERVED_USERNAMES = [
    // Pages: the first segment of each route in `web-application/client/App.js`.
    'about',
    'accept-invitation',
    'accept-terms-of-service',
    'account',
    'admin',
    'age-gate',
    'create',
    'email-confirmation',
    'friends',
    'group',
    'groups',
    'login',
    'register',
    'reset-password',
    'reset-password-request',
    'set-contribution',

    // Paths the server keeps for itself: see `web-application/server/app.js`
    // and `wsServer.js`.
    'api',
    'dist',
    'health',
    'socket',

    // Impersonation: names that could pass for the platform, or for someone who
    // speaks for it.
    'abuse',
    'administrator',
    'administrators',
    'admins',
    'advisory-board',
    'board',
    'communities',
    'communities-social',
    'communities-support',
    'communities-team',
    'communitiessocial',
    'contact',
    'help',
    'helpdesk',
    'hostmaster',
    'info',
    'legal',
    'mod',
    'moderator',
    'moderators',
    'mods',
    'no-reply',
    'noreply',
    'official',
    'owner',
    'postmaster',
    'press',
    'root',
    'safety',
    'security',
    'staff',
    'superadmin',
    'support',
    'sysadmin',
    'system',
    'team',
    'trust',
    'webmaster',

    // Impersonation: names that could pass for a group of people in a mention, or
    // for the lack of a person.
    'all',
    'anonymous',
    'deleted',
    'everyone',
    'guest',
    'here',
    'null',
    'undefined',
    'unknown',

    // Future features: content and feeds.
    'activity',
    'announcement',
    'announcements',
    'article',
    'articles',
    'blog',
    'bookmark',
    'bookmarks',
    'calendar',
    'comment',
    'comments',
    'discover',
    'draft',
    'drafts',
    'event',
    'events',
    'explore',
    'feed',
    'feeds',
    'file',
    'files',
    'hashtag',
    'hashtags',
    'image',
    'images',
    'link',
    'links',
    'list',
    'lists',
    'location',
    'locations',
    'map',
    'media',
    'news',
    'page',
    'pages',
    'photo',
    'photos',
    'place',
    'places',
    'poll',
    'polls',
    'popular',
    'post',
    'posts',
    'saved',
    'share',
    'stories',
    'story',
    'tag',
    'tags',
    'topic',
    'topics',
    'trending',
    'video',
    'videos',

    // Future features: people, organizing and messages.
    'chat',
    'community',
    'conversation',
    'conversations',
    'find',
    'follow',
    'followers',
    'following',
    'forum',
    'forums',
    'friend',
    'inbox',
    'invitation',
    'invitations',
    'invite',
    'invites',
    'me',
    'member',
    'members',
    'mention',
    'mentions',
    'message',
    'messages',
    'notification',
    'notifications',
    'organization',
    'organizations',
    'people',
    'profile',
    'profiles',
    'project',
    'projects',
    'search',
    'user',
    'users',

    // Future features: the cooperative, and paying for it.
    'billing',
    'co-op',
    'contribute',
    'contribution',
    'contributions',
    'coop',
    'cooperative',
    'donate',
    'donation',
    'donations',
    'governance',
    'marketplace',
    'membership',
    'proposal',
    'proposals',
    'store',
    'vote',
    'votes',
    'voting',

    // Future features: accounts, settings and running the site.
    'auth',
    'authentication',
    'dashboard',
    'home',
    'logout',
    'moderation',
    'preferences',
    'report',
    'reports',
    'settings',
    'sign-in',
    'sign-out',
    'sign-up',
    'signin',
    'signout',
    'signup',
    'stats',
    'verify',
    'welcome',

    // Future features: information about the platform and its software.
    'app',
    'apps',
    'assets',
    'developers',
    'docs',
    'documentation',
    'download',
    'downloads',
    'faq',
    'features',
    'guidelines',
    'oauth',
    'operating-agreement',
    'privacy',
    'public',
    'roadmap',
    'rules',
    'static',
    'status',
    'terms',
    'terms-of-service',
    'tos',
    'webhook',
    'webhooks'
]

/**
 * Is `username` one of the words nobody can register as their username?
 *
 * Ignores case, because the client's router does: `/Admin` is the admin page
 * too.
 *
 * @param {string} username The username to check.
 *
 * @returns {boolean} True when it's reserved.
 */
const isReservedUsername = function(username) {
    return RESERVED_USERNAMES.includes(username.trim().toLowerCase())
}

module.exports = {
    RESERVED_USERNAMES: RESERVED_USERNAMES,
    isReservedUsername: isReservedUsername
}
