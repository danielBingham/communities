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
 * Comments in the browser: a post's comment thread, the comment form, and
 * what a comment's controls do (its menu, "Reply").
 *
 * Comments are found in their post (postLib.getPostById(), or
 * getPostByText() for one the test made in the browser), since a page can
 * show more than one post's.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * For creating comments as a test's starting point, without the UI, use
 * test/lib/postComments.js.
 *
 * The notifications a comment sends are in the header's notification menu
 * (app.js). The ...NotificationText() functions at the end give the text of
 * each, as the server words it, for a test to find and check them by.
 ******************************************************************************/

const { eventually } = require('./wait')

// A comment, as a post's thread shows it: an article inside the post's, with
// the id 'comment-<id>'. It's found by its class as well as its role, like a
// post (see posts.js): the profile card beside a permalink is an article too.
const COMMENT = '.post-comment[role="article"]'

// The comment form: the one at the end of the thread for a new comment, and
// the one an edit opens in the comment's place. They have no role or name to
// find them by, so they're found by class, and told apart by their buttons.
const COMMENT_FORM = '.post-comment-form'

// ============================================================================
// The thread
// ============================================================================

/**
 * Get the comment with this id in `scope`.
 *
 * As with posts, to check what a comment shows, get it by its id, which
 * doesn't change, and then check its content.
 *
 * @param {Page|Locator} scope Where to look: a page, a post, or part of one.
 * @param {string} id The comment's id.
 *
 * @returns {Locator}
 */
const getCommentById = function(scope, id) {
    return scope.locator(`${COMMENT}[id="comment-${id}"]`)
}

/**
 * Get the comments `post` shows, in the order it shows them.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getComments = function(post) {
    return post.locator(COMMENT)
}

/**
 * Get the ids of the comments `post` shows, in the order it shows them. A
 * value, read from the page.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Promise<string[]>}
 */
const getCommentIds = async function(post) {
    return await getComments(post).evaluateAll((shown) => shown.map((comment) => comment.id.replace(/^comment-/, '')))
}

/**
 * Get the comments in `post` whose text includes `text`. For a comment the
 * test made in the browser, whose id it doesn't know.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 * @param {string} text Text in the comment, as it reads on the page.
 *
 * @returns {Locator}
 */
const getCommentByText = function(post, text) {
    return getComments(post).filter({ hasText: text })
}

/**
 * Get what `comment` says: its innerText() is the comment as it reads, with
 * mentions shown as '@' and the name of the person mentioned. For a comment
 * a moderator removed, it's the notice saying so. Found by class: it's the
 * comment's text, with nothing around it to find it by.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Locator}
 */
const getCommentContent = function(comment) {
    return comment.locator(':scope > .post-comment__content')
}

/**
 * Get the link to the profile of the user who wrote `comment`, which is
 * named for them. The first link in its header, which is found by class.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Locator}
 */
const getCommentAuthor = function(comment) {
    return comment.locator(':scope > .post-comment__header').getByRole('link').first()
}

/**
 * Get the link that shows `post`'s comments, which a feed folds away: 'Show 2
 * comments.'
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getShowCommentsLink = function(post) {
    return post.getByRole('link', { name: /^Show \d+ comments\.$/ })
}

/**
 * Get the link that folds `post`'s comments away again: 'Hide 2 comments.'
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getHideCommentsLink = function(post) {
    return post.getByRole('link', { name: /^Hide \d+ comments\.$/ })
}

/**
 * Get `comment`'s "Reply" link, which is named for who it replies to: 'Reply
 * to Test User1'.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Locator}
 */
const getReplyLink = function(comment) {
    return comment.getByRole('link', { name: /^Reply to / })
}

/**
 * Get the items in `comment`'s menu ('Copy Link', 'edit', 'delete', ...),
 * once it's open.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Locator}
 */
const getCommentMenuItems = function(comment) {
    return comment.getByRole('menuitem')
}

/**
 * Get the confirmation the app asks for before it deletes a comment.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDeleteCommentDialog = function(page) {
    return page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to delete this comment?' })
}

// ============================================================================
// The comment form
// ============================================================================

/**
 * Get the link at the end of `post`'s thread that opens the form for a new
 * comment.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getStartCommentLink = function(post) {
    return post.getByRole('link', { name: 'Start a comment...', exact: true })
}

/**
 * Get the form for a new comment on `post`, at the end of its thread, once
 * it's open.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getCommentForm = function(post) {
    return post.locator(COMMENT_FORM).filter({ has: post.page().getByRole('button', { name: 'Comment', exact: true }) })
}

/**
 * Get the form editing a comment on `post`, which takes the comment's place
 * in the thread while it's open.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Locator}
 */
const getEditForm = function(post) {
    return post.locator(COMMENT_FORM).filter({ has: post.page().getByRole('button', { name: 'Save Edit', exact: true }) })
}

/**
 * Get the text box of `form`.
 *
 * @param {Locator} form The form, from getCommentForm() or getEditForm().
 *
 * @returns {Locator}
 */
const getCommentTextbox = function(form) {
    return form.getByRole('combobox', { name: 'Write a comment...' })
}

/**
 * Get the list of users the comment form (or the post form) suggests while a
 * mention is being written: options named for each user, the highlighted one
 * selected.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMentionSuggestions = function(page) {
    return page.getByRole('listbox', { name: 'User suggestions' })
}

/**
 * Get the confirmation the comment form asks for before it discards a
 * comment or an edit with changes in it.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDiscardCommentDialog = function(page) {
    return page.getByRole('alertdialog').filter({ hasText: /Are you sure you want to discard your (comment|edits)\?/ })
}

/**
 * Get the error the app shows when posting a comment or saving an edit
 * fails: a dialog saying what went wrong, 'Attempt to create comment failed.
 * This is probably a network error.', say.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getCommentErrorDialog = function(page) {
    return page.getByRole('dialog').filter({ hasText: /^Attempt to (create|edit) comment/ })
}

/**
 * Open the form for a new comment on `post`. If it's already open (with a
 * draft in it, say), leave it as it is.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const openCommentForm = async function(post) {
    const textbox = getCommentTextbox(getCommentForm(post))
    await getStartCommentLink(post).or(textbox).first().waitFor()
    if ( ! await textbox.isVisible() ) {
        await getStartCommentLink(post).click()
    }
    await textbox.waitFor()
}

/**
 * Start a comment on `post` and write `text` in it, without posting it: a
 * draft.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 * @param {string} text What to write.
 *
 * @returns {Promise<void>}
 */
const writeComment = async function(post, text) {
    await openCommentForm(post)
    await getCommentTextbox(getCommentForm(post)).fill(text)
}

/**
 * Type `keys` into `textbox`, where they continue a mention, and wait for
 * the suggestions for it. The form asks the server for them once typing
 * stops, and until they come, it shows the ones it had before, which may be
 * the same names, so a check of the list could pass on them, only for it to
 * change under the next keystroke.
 *
 * @param {Locator} textbox A comment form's text box, from
 * getCommentTextbox(), or the post form's.
 * @param {string} keys What to type.
 * @param {string} mention The whole of the mention once `keys` are typed,
 * without the '@': 'Test Us', say.
 *
 * @returns {Promise<void>}
 */
const typeMention = async function(textbox, keys, mention) {
    const suggested = textbox.page().waitForResponse((response) => {
        const url = new URL(response.url())
        return url.pathname.endsWith('/users') && url.searchParams.get('mention') === mention
    })
    await textbox.pressSequentially(keys)
    await suggested
}

/**
 * Wait for `done`, which shows once the comment form has done what the test
 * just clicked. If the request it made fails instead, the app says why, and
 * this throws with what it said rather than waiting out the timeout.
 *
 * @param {Page} page
 * @param {Locator} done What shows once the request is done.
 * @param {string} action What the test asked for, to say what failed:
 * 'Posting the comment', say.
 *
 * @returns {Promise<void>}
 */
const waitForCommentRequest = async function(page, done, action) {
    const failed = getCommentErrorDialog(page)
    await done.or(failed).first().waitFor()
    if ( await failed.isVisible() ) {
        throw new Error(`${action} failed. The app says: "${await failed.innerText()}"`)
    }
}

/**
 * Post the new comment in `post`'s comment form, and wait for it to be
 * posted: the form closes, leaving the link to start another.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const submitComment = async function(post) {
    await getCommentForm(post).getByRole('button', { name: 'Comment', exact: true }).click()
    await waitForCommentRequest(post.page(), getStartCommentLink(post), 'Posting the comment')
}

/**
 * Comment `text` on `post`, through the comment form, and wait for it to be
 * posted.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 * @param {string} text What to comment.
 *
 * @returns {Promise<void>}
 */
const commentOn = async function(post, text) {
    await writeComment(post, text)
    await submitComment(post)
}

/**
 * Cancel `form` with changes in it, confirming that they should be
 * discarded, and wait for it to close.
 *
 * @param {Locator} form The form, from getCommentForm() or getEditForm().
 *
 * @returns {Promise<void>}
 */
const discardCommentForm = async function(form) {
    const page = form.page()
    await form.getByRole('button', { name: 'Cancel', exact: true }).click()
    await getDiscardCommentDialog(page).getByRole('button', { name: /^Discard (Comment|Edits)$/ }).click()
    await form.waitFor({ state: 'detached' })
}

// ============================================================================
// A comment's controls
// ============================================================================

/**
 * Open `comment`'s menu.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Promise<void>}
 */
const openCommentMenu = async function(comment) {
    await comment.getByRole('button', { name: 'More options' }).click()
    await getCommentMenuItems(comment).first().waitFor()
}

/**
 * Choose `action` from `comment`'s menu.
 *
 * @param {Locator} comment The comment, from getCommentById().
 * @param {string} action The menu item: 'Copy Link', 'edit', 'delete' or
 * 'Flag for Site Moderators'.
 *
 * @returns {Promise<void>}
 */
const chooseCommentAction = async function(comment, action) {
    await openCommentMenu(comment)
    await comment.getByRole('menuitem', { name: action, exact: true }).click()
}

/**
 * Wait for the form editing a comment on `post` to be ready to use. It opens
 * with its text box empty, and fills in the comment's text, or the draft of
 * an edit to it, on its next render: until then, what the text box says
 * isn't what it will, and anything typed in it is overwritten. So this waits
 * for the text box to have text, which every comment the tests edit has.
 *
 * For an edit the test opens, editComment() waits for this itself. An edit
 * with a draft opens on its own when the post's page loads: wait for this
 * before checking it.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 *
 * @returns {Promise<void>}
 */
const waitForEditForm = async function(post) {
    const textbox = getCommentTextbox(getEditForm(post))
    await textbox.waitFor()
    await eventually(async () => {
        if ( await textbox.inputValue() === '' ) {
            throw new Error(`The edit form hasn't filled in the comment's text.`)
        }
    })
}

/**
 * Open the form to edit `comment`, on `post`, and wait for it to be ready to
 * use. The form takes the comment's place in the thread.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Promise<void>}
 */
const editComment = async function(post, comment) {
    await chooseCommentAction(comment, 'edit')
    await waitForEditForm(post)
}

/**
 * Save the edit of `comment` open in `post`'s thread, and wait for it to be
 * saved: the form closes, and the comment is back in its place.
 *
 * @param {Locator} post The post, from postLib.getPostById().
 * @param {Locator} comment The comment being edited, from getCommentById().
 * While the edit is open it finds nothing; it's how this knows the edit is
 * saved.
 *
 * @returns {Promise<void>}
 */
const saveCommentEdit = async function(post, comment) {
    await getEditForm(post).getByRole('button', { name: 'Save Edit', exact: true }).click()
    await waitForCommentRequest(post.page(), comment, 'Saving the edit')
}

/**
 * Delete `comment` through its menu, confirming it, and wait for it to go.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Promise<void>}
 */
const deleteComment = async function(comment) {
    await chooseCommentAction(comment, 'delete')
    await getDeleteCommentDialog(comment.page()).getByRole('button', { name: 'Yes', exact: true }).click()
    await comment.waitFor({ state: 'detached' })
}

/**
 * Flag `comment` for the site moderators through its menu, confirming it,
 * and wait for its menu to say so.
 *
 * @param {Locator} comment The comment, from getCommentById().
 *
 * @returns {Promise<void>}
 */
const flagComment = async function(comment) {
    const question = comment.page().getByRole('alertdialog').filter({ hasText: 'Are you sure you want to flag this comment for Site moderators?' })
    await chooseCommentAction(comment, 'Flag for Site Moderators')
    await question.getByRole('button', { name: 'Yes', exact: true }).click()
    await question.waitFor({ state: 'detached' })
    await openCommentMenu(comment)
    await comment.getByRole('menuitem', { name: 'Flagged', exact: true }).waitFor()
}

// ============================================================================
// Notifications about comments
// ============================================================================

/**
 * What a notification quotes of a comment or a post: its first 20
 * characters, and '...' if there's more.
 *
 * @param {string} text The comment's or the post's content.
 *
 * @returns {string}
 */
const intro = function(text) {
    return text.length > 20 ? `${text.substring(0, 20)}...` : text
}

/**
 * The text of the notification a user gets when they're mentioned in a
 * comment, as the server words it.
 *
 * Notifications are told apart by what they quote, the first 20 characters
 * of each, so a test that looks for one starts its comment with a short
 * uniqueText(), which is unique in its first 20.
 *
 * @param {Object} about What the notification is about.
 * @param {string} about.commenter The name of the user who commented.
 * @param {string} about.comment The comment's content, as it was written.
 * @param {string} about.postAuthor The name of the post's author.
 * @param {string} about.post The post's content.
 *
 * @returns {string}
 */
const mentionNotificationText = function({ commenter, comment, postAuthor, post }) {
    return `${commenter} mentioned you in their comment, "${intro(comment)}", on a post by ${postAuthor}, "${intro(post)}".`
}

/**
 * The text of the notification a user subscribed to a post gets when
 * someone comments on it.
 *
 * @param {Object} about What the notification is about.
 * @param {string} about.commenter The name of the user who commented.
 * @param {string} about.comment The comment's content, as it was written.
 * @param {string} about.post The post's content.
 *
 * @returns {string}
 */
const subscriberNotificationText = function({ commenter, comment, post }) {
    return `${commenter} commented, "${intro(comment)}", on a post, "${intro(post)}", you subscribe to.`
}

/**
 * The text of the notification a post's author gets when someone comments on
 * it.
 *
 * @param {Object} about What the notification is about.
 * @param {string} about.commenter The name of the user who commented.
 * @param {string} about.comment The comment's content, as it was written.
 * @param {string} about.post The post's content.
 *
 * @returns {string}
 */
const authorNotificationText = function({ commenter, comment, post }) {
    return `${commenter} commented, "${intro(comment)}", on your post, "${intro(post)}"`
}

module.exports = {
    getCommentById: getCommentById,
    getComments: getComments,
    getCommentIds: getCommentIds,
    getCommentByText: getCommentByText,
    getCommentContent: getCommentContent,
    getCommentAuthor: getCommentAuthor,
    getShowCommentsLink: getShowCommentsLink,
    getHideCommentsLink: getHideCommentsLink,
    getReplyLink: getReplyLink,
    getCommentMenuItems: getCommentMenuItems,
    getDeleteCommentDialog: getDeleteCommentDialog,

    getStartCommentLink: getStartCommentLink,
    getCommentForm: getCommentForm,
    getEditForm: getEditForm,
    getCommentTextbox: getCommentTextbox,
    getMentionSuggestions: getMentionSuggestions,
    typeMention: typeMention,
    getDiscardCommentDialog: getDiscardCommentDialog,
    getCommentErrorDialog: getCommentErrorDialog,
    openCommentForm: openCommentForm,
    writeComment: writeComment,
    submitComment: submitComment,
    commentOn: commentOn,
    discardCommentForm: discardCommentForm,

    openCommentMenu: openCommentMenu,
    chooseCommentAction: chooseCommentAction,
    waitForEditForm: waitForEditForm,
    editComment: editComment,
    saveCommentEdit: saveCommentEdit,
    deleteComment: deleteComment,
    flagComment: flagComment,

    mentionNotificationText: mentionNotificationText,
    subscriberNotificationText: subscriberNotificationText,
    authorNotificationText: authorNotificationText
}
