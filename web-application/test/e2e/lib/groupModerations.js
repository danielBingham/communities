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
 * A group's moderation in the browser: flagging posts and comments for the
 * group's moderators, from their menus; what a post or a comment shows while
 * it waits on them; the "Moderate for Group" dialog they approve or reject it
 * with; and the group's moderation queue, under "Moderation" in the group
 * menu's "More".
 *
 * Flagging for the site's moderators is in posts.js and comments.js, with
 * the rest of a post's and a comment's menus.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * For flagging and moderating as a test's starting point, without the UI,
 * use test/lib/groupModerations.js. The notifications moderation sends are
 * in the header's notification menu (app.js); the ...NotificationText()
 * functions at the end give the text of each, as the server words it.
 ******************************************************************************/

const { eventually, waitForPageToCatchUp } = require('./wait')
const { openGroup, chooseMoreAction } = require('./groups')
const { choosePostAction, getPostMenuItems, openPostMenu } = require('./posts')
const { chooseCommentAction, getCommentMenuItems, openCommentMenu } = require('./comments')

// An entry in the moderation queue: a post, or a comment in a card of its own
// with a link to the post it's on. Neither has a role or a name of its own
// around it, so they're found by class.
const QUEUED_POST = '.moderation__post'
const QUEUED_COMMENT = '.post-comment-awaiting-group-moderation'

// ============================================================================
// Waiting on the group's moderators
// ============================================================================

/**
 * Get where a post in a group says it's waiting on the group's moderators:
 * 'pending' while it's held for approval, 'flagged' once it's been flagged.
 * A post that isn't waiting doesn't have it. Its title says what it is: a
 * link that opens the "Moderate for Group" dialog for the group's
 * moderators ('Moderate Post for Group'), plain text for everyone else
 * ('Group Post Moderation').
 *
 * @param {Locator} postLocator From postLib.getPostById() or
 * postLib.getPostByText().
 *
 * @returns {Locator}
 */
const getPostModerationStatus = function(postLocator) {
    return postLocator.getByTitle(/^(Group Post Moderation|Moderate Post for Group)$/)
}

/**
 * Get where a comment in a group says it's waiting on the group's
 * moderators: 'flagged', once it's been flagged. Like a post's: a link for
 * the group's moderators ('Moderate Comment for Group'), plain text for
 * everyone else ('Group Comment Moderation').
 *
 * @param {Locator} commentLocator From commentLib.getCommentById().
 *
 * @returns {Locator}
 */
const getCommentModerationStatus = function(commentLocator) {
    return commentLocator.getByTitle(/^(Group Comment Moderation|Moderate Comment for Group)$/)
}

/**
 * Get the moderation status `statusLocator` shows: 'flagged' or 'pending'.
 * A value, read from the page.
 *
 * @param {Locator} statusLocator From getPostModerationStatus() or
 * getCommentModerationStatus().
 *
 * @returns {Promise<string>}
 */
const getModerationStatusText = async function(statusLocator) {
    return (await statusLocator.innerText()).trim().toLowerCase()
}

// ============================================================================
// Flagging
// ============================================================================

/**
 * Wait for the page to send a group moderation request, and fail with what
 * the server said if it was refused.
 *
 * @param {Page} page
 * @param {string} method 'POST' to flag; 'PATCH' to approve or reject.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * sends the request.
 */
const waitForModerationChange = async function(page, method) {
    // A flag is POSTed to /group/:groupId/moderations, and a decision is
    // PATCHed to /group/:groupId/moderation/:id.
    const moderationPath = /\/group\/[^/]+\/(moderations|moderation\/[^/]+)$/

    const isModerationChange = function(response) {
        const path = new URL(response.url()).pathname
        const sameMethod = response.request().method() === method
        return sameMethod && moderationPath.test(path)
    }

    // The listener starts here, before the first await, so it catches a
    // response to an action taken after this is called.
    const response = await page.waitForResponse(isModerationChange)
    if ( ! response.ok() ) {
        const body = await response.text()
        throw new Error(`The group moderation request was refused: ${response.status()} ${body}`)
    }
    await waitForPageToCatchUp(page, response)
    return response
}

/**
 * Get the confirmation the app asks for before it flags a post or a comment
 * for the group's moderators.
 *
 * @param {Page} page
 * @param {string} target 'post' or 'comment'.
 *
 * @returns {Locator}
 */
const getFlagForGroupDialog = function(page, target) {
    return page.getByRole('alertdialog').filter({ hasText: `Are you sure you want to flag this ${target} for Group moderators?` })
}

/**
 * Choose "Flag for Group Moderators" from `postLocator`'s menu, which asks
 * the user to confirm it, and wait for the question. Answer it with
 * confirmFlag(), or cancel it from getFlagForGroupDialog();
 * flagPostForGroup() does it all.
 *
 * @param {Locator} postLocator From postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const startFlaggingPost = async function(postLocator) {
    await choosePostAction(postLocator, 'Flag for Group Moderators')
    await getFlagForGroupDialog(postLocator.page(), 'post').waitFor()
}

/**
 * Choose "Flag for Group Moderators" from `commentLocator`'s menu, which
 * asks the user to confirm it, and wait for the question. As with a post's,
 * answer it with confirmFlag(); flagCommentForGroup() does it all.
 *
 * @param {Locator} commentLocator From commentLib.getCommentById().
 *
 * @returns {Promise<void>}
 */
const startFlaggingComment = async function(commentLocator) {
    await chooseCommentAction(commentLocator, 'Flag for Group Moderators')
    await getFlagForGroupDialog(commentLocator.page(), 'comment').waitFor()
}

/**
 * Answer "Yes" to the question flagging a post or comment for the group's
 * moderators asks, and wait for the flag to be saved and the question to
 * close.
 *
 * @param {Page} page
 * @param {string} target 'post' or 'comment': what's being flagged.
 *
 * @returns {Promise<void>}
 */
const confirmFlag = async function(page, target) {
    const dialogLocator = getFlagForGroupDialog(page, target)
    const flagged = waitForModerationChange(page, 'POST')
    await dialogLocator.getByRole('button', { name: 'Yes', exact: true }).click()
    await flagged
    await dialogLocator.waitFor({ state: 'detached' })
}

/**
 * Flag `postLocator` for the group's moderators, from its menu, confirming
 * it, and wait for the flag to be saved and the post to say it's flagged.
 *
 * @param {Locator} postLocator From postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const flagPostForGroup = async function(postLocator) {
    await startFlaggingPost(postLocator)
    await confirmFlag(postLocator.page(), 'post')
    await getPostModerationStatus(postLocator).waitFor()
}

/**
 * Flag `commentLocator` for the group's moderators, from its menu,
 * confirming it, and wait for the flag to be saved and the comment to say
 * it's flagged.
 *
 * @param {Locator} commentLocator From commentLib.getCommentById().
 *
 * @returns {Promise<void>}
 */
const flagCommentForGroup = async function(commentLocator) {
    await startFlaggingComment(commentLocator)
    await confirmFlag(commentLocator.page(), 'comment')
    await getCommentModerationStatus(commentLocator).waitFor()
}

/**
 * Get the names of the items in `postLocator`'s menu, in its order ('Copy
 * Link', 'Flag for Group Moderators', 'Flagged', ...). A value, read from the
 * page, with the menu opened to read it.
 *
 * @param {Locator} postLocator From postLib.getPostById().
 *
 * @returns {Promise<string[]>}
 */
const getPostMenuItemNames = async function(postLocator) {
    await openPostMenu(postLocator)
    return (await getPostMenuItems(postLocator).allInnerTexts()).map((item) => item.trim())
}

/**
 * Get the names of the items in `commentLocator`'s menu, in its order ('Copy
 * Link', 'Flag for Group Moderators', 'Flagged', ...). A value, read from the
 * page, with the menu opened to read it.
 *
 * @param {Locator} commentLocator From commentLib.getCommentById().
 *
 * @returns {Promise<string[]>}
 */
const getCommentMenuItemNames = async function(commentLocator) {
    await openCommentMenu(commentLocator)
    return (await getCommentMenuItems(commentLocator).allInnerTexts()).map((item) => item.trim())
}

// ============================================================================
// Moderating
// ============================================================================

/**
 * Get the "Moderate for Group" dialog, which a group moderator approves or
 * rejects a post or a comment with.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getModerationDialog = function(page) {
    return page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Moderate for Group', exact: true }) })
}

/**
 * Get the "Moderate for Group" dialog's field for the reason for the
 * decision, which is optional.
 *
 * @param {Locator} dialogLocator From getModerationDialog().
 *
 * @returns {Locator}
 */
const getReasonField = function(dialogLocator) {
    return dialogLocator.getByRole('textbox', { name: 'Moderation Reason (Optional)', exact: true })
}

/**
 * Open the "Moderate for Group" dialog from `statusLocator`, the link a
 * post or comment waiting on the group's moderators shows them, and wait for
 * it.
 *
 * @param {Locator} statusLocator From getPostModerationStatus() or
 * getCommentModerationStatus().
 *
 * @returns {Promise<void>}
 */
const openModerationDialog = async function(statusLocator) {
    await statusLocator.click()
    await getModerationDialog(statusLocator.page()).waitFor()
}

/**
 * Open the "Moderate for Group" dialog from "Moderate for Group" in
 * `postLocator`'s menu, which the group's moderators are offered in place of
 * the flag once a post is waiting on them, and wait for it.
 *
 * @param {Locator} postLocator From postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const openModerationDialogFromMenu = async function(postLocator) {
    await choosePostAction(postLocator, 'Moderate for Group')
    await getModerationDialog(postLocator.page()).waitFor()
}

/**
 * Approve or reject in the "Moderate for Group" dialog, once it's open, with
 * `reason`, if one is given, and wait for the decision to be saved. Once it
 * is, the dialog closes, and the post or comment stops waiting on the
 * group's moderators: it leaves the moderation queue, and a rejected one
 * shows it was removed in its place.
 *
 * @param {Page} page
 * @param {string} decision 'Approve' or 'Reject'.
 * @param {string} [reason] Why, for the post's or comment's author.
 *
 * @returns {Promise<void>}
 */
const decideModeration = async function(page, decision, reason) {
    const dialogLocator = getModerationDialog(page)
    if ( reason !== undefined ) {
        await getReasonField(dialogLocator).fill(reason)
    }

    const moderated = waitForModerationChange(page, 'PATCH')
    await dialogLocator.getByRole('button', { name: decision, exact: true }).click()
    await moderated
    await dialogLocator.waitFor({ state: 'detached' })
}

/**
 * Approve or reject what `statusLocator` is on, through the "Moderate for
 * Group" dialog it opens, with `reason`, if one is given, and wait for the
 * decision to be saved (see decideModeration()).
 *
 * @param {Locator} statusLocator From getPostModerationStatus() or
 * getCommentModerationStatus(): the link the group's moderators are shown.
 * @param {string} decision 'Approve' or 'Reject'.
 * @param {string} [reason] Why, for the post's or comment's author.
 *
 * @returns {Promise<void>}
 */
const moderate = async function(statusLocator, decision, reason) {
    await openModerationDialog(statusLocator)
    await decideModeration(statusLocator.page(), decision, reason)
}

// ============================================================================
// What a removed post or comment shows
// ============================================================================

/**
 * What a post a group moderator removed shows in place of its content.
 *
 * @param {string} [reason] The reason the moderator gave, if any.
 *
 * @returns {string}
 */
const removedPostText = function(reason) {
    return reason ? `Post removed by a Group moderator with explanation: ${reason}` : 'Post removed by a Group moderator.'
}

/**
 * What a comment a group moderator removed shows in place of its content.
 *
 * @param {string} [reason] The reason the moderator gave, if any.
 *
 * @returns {string}
 */
const removedCommentText = function(reason) {
    return reason ? `Comment removed by a Group moderator with explanation: ${reason}` : 'Comment removed by a Group moderator.'
}

// ============================================================================
// The moderation queue
// ============================================================================

/**
 * Get the moderation queue's header: how many requests for moderation it
 * has ('Showing 1 to 2 of 2 Requests for Moderation'), or 'Showing 0 posts'.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getQueueCount = function(page) {
    return page.getByText(/^Showing (0 posts|\d+ to \d+ of \d+ Requests for Moderation)$/)
}

/**
 * Get the entries in the moderation queue, in order: its posts, and its
 * comments, each in a card with a link to the post it's on.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getQueueEntries = function(page) {
    return page.locator(`${QUEUED_POST}, ${QUEUED_COMMENT}`)
}

/**
 * Get the ids of what the moderation queue lists, in the order it lists
 * them: a post's id for a post, a comment's for a comment. A value, read
 * from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getQueuedIds = async function(page) {
    // Runs in the page. An entry's article is a post, whose element id is
    // the post's id, or a comment, whose element id is `comment-` and the
    // comment's id.
    const readIds = function(entries) {
        const ids = []
        for (const entry of entries) {
            const article = entry.querySelector('[role="article"]')
            if ( article === null ) {
                ids.push(null)
            } else if ( article.id.startsWith('comment-') ) {
                ids.push(article.id.substring('comment-'.length))
            } else {
                ids.push(article.id)
            }
        }
        return ids
    }

    return await getQueueEntries(page).evaluateAll(readIds)
}

/**
 * Get the card a comment in the moderation queue is in, which links to the
 * post it's on ('View Context').
 *
 * @param {Page} page
 * @param {string} commentId
 *
 * @returns {Locator}
 */
const getQueuedCommentCard = function(page, commentId) {
    return page.locator(QUEUED_COMMENT).filter({ has: page.locator(`[id="comment-${commentId}"]`) })
}

/**
 * Wait for the moderation queue to show what `loaded`, its request for the
 * queue, brought back: its header, and an entry for each post and comment
 * still waiting on the group's moderators. Each entry renders once its post
 * and author are loaded, after the header, so a check of what the queue
 * lists, or doesn't, waits for this.
 *
 * @param {Page} page
 * @param {Promise<Response>} loaded From waitForQueueRequest(), set up before
 * the action that loads the queue.
 *
 * @returns {Promise<void>}
 */
const waitForModerationQueue = async function(page, loaded) {
    const response = await loaded
    const { list, dictionary } = await response.json()
    const waiting = list.filter((id) => dictionary[id].status === 'flagged' || dictionary[id].status === 'pending')

    await getQueueCount(page).waitFor()
    await eventually(async () => {
        const shown = await getQueueEntries(page).count()
        if ( shown !== waiting.length ) {
            throw new Error(`The moderation queue shows ${shown} entries, of the ${waiting.length} it loaded.`)
        }
    })
}

/**
 * Wait for the page to fetch a group's moderation queue, and fail with what
 * the server said if it couldn't.
 *
 * @param {Page} page
 * @param {Group} group
 *
 * @returns {Promise<Response>} A promise to pass to
 * waitForModerationQueue(), set up before the action that loads the queue.
 */
const waitForQueueRequest = async function(page, group) {
    const isQueueRequest = function(response) {
        const path = new URL(response.url()).pathname
        const isGet = response.request().method() === 'GET'
        return isGet && path.endsWith(`/group/${group.id}/moderations`)
    }

    // The listener starts here, before the first await, so it catches a
    // response to an action taken after this is called.
    const response = await page.waitForResponse(isQueueRequest)
    if ( ! response.ok() ) {
        const body = await response.text()
        throw new Error(`Fetching the moderation queue failed: ${response.status()} ${body}`)
    }
    return response
}

/**
 * Open `group`'s moderation queue, as a person does: from "Moderation" in
 * the group menu's "More", which only the group's moderators are offered.
 * Wait for it to show what's waiting.
 *
 * @param {Page} page A window of one of the group's moderators.
 * @param {Group} group
 *
 * @returns {Promise<void>}
 */
const openModerationQueue = async function(page, group) {
    await openGroup(page, group)
    const loaded = waitForQueueRequest(page, group)
    await chooseMoreAction(page, 'Moderation')
    await page.waitForURL((url) => url.pathname === `/group/${group.slug}/moderation`)
    await waitForModerationQueue(page, loaded)
}

/**
 * Go to the moderation queue's page `name` ('Next', 'Previous', 'First' or
 * 'Last'), with its paging controls, and wait for it to show what's on it.
 *
 * @param {Page} page A window on the moderation queue.
 * @param {Group} group
 * @param {string} name
 *
 * @returns {Promise<void>}
 */
const goToQueuePage = async function(page, group, name) {
    const loaded = waitForQueueRequest(page, group)
    await getQueuePagination(page).getByRole('button', { name: name, exact: true }).click()
    await waitForModerationQueue(page, loaded)
}

/**
 * Get the moderation queue's paging controls, which it only shows when it
 * has more than a page (20) to show.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getQueuePagination = function(page) {
    return page.getByRole('navigation', { name: 'Pagination', exact: true })
}

/**
 * Get which page the moderation queue's paging controls say it's showing:
 * '1 of 2'.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getQueuePageNumber = function(page) {
    return getQueuePagination(page).getByText(/^\d+ of \d+$/)
}

// ============================================================================
// Notifications about moderation
// ============================================================================

/**
 * What a notification quotes of the post or comment it's about: its first
 * 100 characters, and '...' whatever its length.
 *
 * @param {string} text The post's or comment's content.
 *
 * @returns {string}
 */
const intro = function(text) {
    return `${text.substring(0, 100)}...`
}

/**
 * The text of the notification a group's moderators and admins get when a
 * post in it is flagged for them, or is held for their approval.
 *
 * @param {Group} group
 *
 * @returns {string}
 */
const flaggedPostNotificationText = function(group) {
    return `A post in ${group.title} is awaiting moderation.`
}

/**
 * The text of the notification a group's moderators and admins get when a
 * comment in it is flagged for them.
 *
 * @param {Group} group
 *
 * @returns {string}
 */
const flaggedCommentNotificationText = function(group) {
    return `A comment in ${group.title} has been flagged.`
}

/**
 * The text of the notification a post's author gets when the group's
 * moderators remove it.
 *
 * @param {Group} group
 * @param {string} content The post's content.
 *
 * @returns {string}
 */
const removedPostNotificationText = function(group, content) {
    return `Moderators of ${group.title} removed your post, "${intro(content)}"`
}

/**
 * The text of the notification a post's author gets when the group's
 * moderators approve it, after holding it for their approval. Unlike a
 * removal's, it doesn't quote the post.
 *
 * @param {Group} group
 *
 * @returns {string}
 */
const approvedPostNotificationText = function(group) {
    return `Moderators of ${group.title} approved your post.`
}

/**
 * The text of the notification a comment's author gets when the group's
 * moderators remove it.
 *
 * @param {Group} group
 * @param {string} content The comment's content.
 *
 * @returns {string}
 */
const removedCommentNotificationText = function(group, content) {
    return `Moderators of ${group.title} removed your comment, "${intro(content)}"`
}

module.exports = {
    getPostModerationStatus: getPostModerationStatus,
    getCommentModerationStatus: getCommentModerationStatus,
    getModerationStatusText: getModerationStatusText,

    waitForModerationChange: waitForModerationChange,
    getFlagForGroupDialog: getFlagForGroupDialog,
    startFlaggingPost: startFlaggingPost,
    startFlaggingComment: startFlaggingComment,
    confirmFlag: confirmFlag,
    flagPostForGroup: flagPostForGroup,
    flagCommentForGroup: flagCommentForGroup,
    getPostMenuItemNames: getPostMenuItemNames,
    getCommentMenuItemNames: getCommentMenuItemNames,

    getModerationDialog: getModerationDialog,
    getReasonField: getReasonField,
    openModerationDialog: openModerationDialog,
    openModerationDialogFromMenu: openModerationDialogFromMenu,
    decideModeration: decideModeration,
    moderate: moderate,

    removedPostText: removedPostText,
    removedCommentText: removedCommentText,

    getQueueCount: getQueueCount,
    getQueueEntries: getQueueEntries,
    getQueuedIds: getQueuedIds,
    getQueuedCommentCard: getQueuedCommentCard,
    waitForQueueRequest: waitForQueueRequest,
    waitForModerationQueue: waitForModerationQueue,
    openModerationQueue: openModerationQueue,
    getQueuePagination: getQueuePagination,
    getQueuePageNumber: getQueuePageNumber,
    goToQueuePage: goToQueuePage,

    flaggedPostNotificationText: flaggedPostNotificationText,
    flaggedCommentNotificationText: flaggedCommentNotificationText,
    removedPostNotificationText: removedPostNotificationText,
    approvedPostNotificationText: approvedPostNotificationText,
    removedCommentNotificationText: removedCommentNotificationText
}
