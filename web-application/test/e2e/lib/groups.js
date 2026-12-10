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
 * Groups in the browser: a group's page and its menu, with the buttons that
 * join, leave, request, accept and reject a membership, the forms that create
 * a group and change its settings, and the lists of groups on the Groups
 * pages.
 *
 * The get...() functions return a Locator (or, where they say so, a value
 * read from the page) and do nothing to the page; the rest are actions.
 *
 * Posting in a group uses the post form, in posts.js, opened from the
 * group's menu with openGroupPostForm(). A group's member lists, and inviting
 * friends to it, are in groupMembers.js. For creating groups, members and
 * group posts as a test's starting point, without the UI, use
 * test/lib/groups.js and test/lib/posts.js.
 ******************************************************************************/

const crypto = require('node:crypto')

const config = require('./config')
const { openPage } = require('./app')
const { chooseFiles } = require('./media')
const { eventually } = require('./wait')

const RUN = crypto.randomBytes(3).toString('hex')
let tagged = 0

/**
 * A tag for the end of the titles of the groups a test makes, unique to the
 * run: 'e2e 1a2b3c 4'. A group's URL has to be unique across the site, and
 * staging has everyone else's groups, and other runs'. The tag is only
 * lowercase letters, numbers and spaces, so the URL the group form makes of a
 * title ending in it ends in the tag with dashes for its spaces
 * ('e2e-1a2b3c-4'). Searching for it finds the groups that have it.
 *
 * @returns {string}
 */
const uniqueTag = function() {
    tagged += 1
    return `e2e ${RUN} ${tagged}`
}

// ============================================================================
// A group's page
// ============================================================================

/**
 * Get the 404 error a group's page shows when the group doesn't exist or the
 * user can't see it.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupNotFoundError = function(page) {
    return page.getByRole('heading', { name: '404 Error: Not Found', exact: true })
}

/**
 * Get the group's profile, beside its page: its image, title, visibility,
 * posting permissions and short description. Found by class: it's a plain
 * block of the page, with no role or name.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupProfile = function(page) {
    return page.locator('.group-profile')
}

/**
 * Get the title the group's profile shows. Found by class, like the profile.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupTitle = function(page) {
    return getGroupProfile(page).locator('.group-profile__title')
}

/**
 * Get the short description the group's profile shows, without the "Learn
 * more." link to its About page that follows it. A value, read from the
 * page. Found by class, like the profile.
 *
 * @param {Page} page
 *
 * @returns {Promise<string>}
 */
const getShortDescription = async function(page) {
    const text = await getGroupProfile(page).locator('.group-profile__short-description').innerText()
    return text.replace(/\s*Learn more\.$/, '').trim()
}

/**
 * Get who the group's profile says may post in it: 'Anyone may Post',
 * 'Members may Post', 'Posts Require Approval' or 'Only Moderators may
 * Post'. Found by class: it's plain text with an icon.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getPostingPermissions = function(page) {
    return getGroupProfile(page).locator('.post-permissions')
}

/**
 * Get the group's image, on its profile. Wait for it with
 * mediaLib.waitForMedia() before checking which file it is (getFileId()) or
 * its size (getMediaSize()).
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupImage = function(page) {
    return getGroupProfile(page).getByRole('img')
}

/**
 * Get what a group's feed says instead of its posts to someone who can see
 * the group, but not its content.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getPrivateContentMessage = function(page) {
    return page.getByText('The contents of this group are private.', { exact: true })
}

/**
 * Get a section of the group's About tab by its heading: 'About This Group'
 * or 'Group Rules'.
 *
 * @param {Page} page
 * @param {string} heading
 *
 * @returns {Locator}
 */
const getAboutSection = function(page, heading) {
    return page.locator('section').filter({ has: page.getByRole('heading', { name: heading, exact: true }) })
}

/**
 * Get what a section of the group's About tab says, without its heading. A
 * value, read from the page.
 *
 * @param {Locator} sectionLocator From getAboutSection().
 *
 * @returns {Promise<string>}
 */
const getAboutText = async function(sectionLocator) {
    return await sectionLocator.evaluate((section) => Array.from(section.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
        .join('')
        .trim())
}

/**
 * Wait for a group's page to have loaded: either the group's profile, or the
 * 404 error saying it doesn't exist or can't be seen. Its feed and its other
 * tabs load after; wait for those separately.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const waitForGroupPage = async function(page) {
    await getGroupTitle(page).or(getGroupNotFoundError(page)).first().waitFor()
}

/**
 * Open `group`'s page, or one of its tabs, and wait for it to load.
 *
 * @param {Page} page
 * @param {Group} group
 * @param {string} [tab] The tab's path under the group's: 'about',
 * 'settings', 'subgroups', ... The feed, by default.
 *
 * @returns {Promise<void>}
 */
const openGroup = async function(page, group, tab) {
    await openPage(page, tab ? `/group/${group.slug}/${tab}` : `/group/${group.slug}`)
    await waitForGroupPage(page)
}

// ============================================================================
// A group's menu
// ============================================================================

/**
 * Get the group's menu, beside its page: the membership buttons, "Create",
 * "Feed", "Members", "Subgroups" and "More".
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupMenu = function(page) {
    return page.getByRole('navigation', { name: 'Group', exact: true })
}

/**
 * Follow one of the links in the group's menu: 'Feed', 'Members',
 * 'Administrators', 'Subgroups', 'About', 'Settings', ... The submenus they're
 * in are open, on a desktop window, until they're closed.
 *
 * @param {Page} page
 * @param {string} name
 *
 * @returns {Promise<void>}
 */
const followGroupLink = async function(page, name) {
    await getGroupMenu(page).getByRole('link', { name: name, exact: true }).click()
}

/**
 * Get one of the membership buttons the group's menu offers someone who
 * isn't a member: 'Join', 'Request', 'Accept', 'Reject' or 'Cancel' (a
 * request to join).
 *
 * @param {Page} page
 * @param {string} name
 *
 * @returns {Locator}
 */
const getMembershipButton = function(page, name) {
    return getGroupMenu(page).getByRole('button', { name: name, exact: true })
}

/**
 * Get the names of the membership buttons the group's menu offers: 'Join',
 * 'Request', 'Accept', 'Reject', 'Cancel'. A member is offered none. A
 * value, read from the page.
 *
 * @param {Page} page A window on the group's page, loaded.
 *
 * @returns {Promise<string[]>}
 */
const getMembershipButtonNames = async function(page) {
    // By class: the buttons are together in a plain block of the menu, with
    // no role or name of its own.
    const buttons = await getGroupMenu(page).locator('.group-membership-button').getByRole('button').allInnerTexts()
    return buttons.map((name) => name.trim())
}

/**
 * Get the button that opens and closes the group menu's "More" submenu.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMoreButton = function(page) {
    return getGroupMenu(page).getByRole('button', { name: 'More', exact: true })
}

/**
 * Get the items in the group menu's "More" submenu ('About', 'Copy Link',
 * 'Leave', ...), once it's open.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getMoreMenuItems = function(page) {
    return getGroupMenu(page).getByRole('listitem')
        .filter({ has: page.getByRole('button', { name: 'More', exact: true }) })
        .getByRole('list').getByRole('listitem')
}

/**
 * Open the group menu's "More" submenu, if it isn't already. On a desktop
 * window it starts open, and clicking its button would close it.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const openMoreMenu = async function(page) {
    const buttonLocator = getMoreButton(page)
    if ( await buttonLocator.getAttribute('aria-expanded') !== 'true' ) {
        await buttonLocator.click()
    }
    await getMoreMenuItems(page).first().waitFor()
}

/**
 * Choose `action` ('About', 'Copy Link', 'Leave', 'Settings', ...) from the
 * group menu's "More" submenu. Some are links and some are buttons.
 *
 * @param {Page} page
 * @param {string} action
 *
 * @returns {Promise<void>}
 */
const chooseMoreAction = async function(page, action) {
    await openMoreMenu(page)
    await getMoreMenuItems(page).getByRole('link', { name: action, exact: true })
        .or(getMoreMenuItems(page).getByRole('button', { name: action, exact: true }))
        .click()
}

/**
 * Wait for the page to send a request about a group's members, and fail
 * with what the server said if it was refused.
 *
 * @param {Page} page
 * @param {string} method 'POST' to join, ask to join or invite; 'PATCH' to
 * change a membership (accept, ban, promote, ...); 'DELETE' to leave, or to
 * remove one.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * sends the request.
 */
const waitForMembershipChange = function(page, method) {
    return page.waitForResponse((response) => response.request().method() === method
        && /\/group\/[^/]+\/(members|member\/[^/]+)$/.test(new URL(response.url()).pathname)
    ).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`The membership change was refused: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Join the group, from the group menu's "Join" button, and wait for the
 * membership to be saved and the button to go: a member isn't offered it.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const joinGroup = async function(page) {
    const buttonLocator = getMembershipButton(page, 'Join')
    const joined = waitForMembershipChange(page, 'POST')
    await buttonLocator.click()
    await joined
    await buttonLocator.waitFor({ state: 'detached' })
}

/**
 * Get the confirmation "Leave", in the group menu's "More" submenu, asks for
 * before the user leaves the group.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getLeaveGroupDialog = function(page) {
    return page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to leave this group?' })
}

/**
 * Leave the group, from "Leave" in the group menu's "More" submenu,
 * confirming that's what the user wants, and wait for the membership to be
 * removed and the menu to stop offering it.
 *
 * Leaving a group the user can't see without being a member (a Hidden
 * Group) takes the group's page with it: it shows its 404 instead.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const leaveGroup = async function(page) {
    await chooseMoreAction(page, 'Leave')
    const left = waitForMembershipChange(page, 'DELETE')
    await getLeaveGroupDialog(page).getByRole('button', { name: 'Yes', exact: true }).click()
    await left
    await getMoreMenuItems(page).getByRole('button', { name: 'Leave', exact: true }).waitFor({ state: 'detached' })
}

/**
 * Ask to join the group, from the group menu's "Request" button, and wait for
 * the request to be saved and the menu to offer to cancel it instead.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const requestMembership = async function(page) {
    const requested = waitForMembershipChange(page, 'POST')
    await getMembershipButton(page, 'Request').click()
    await requested
    await getMembershipButton(page, 'Cancel').waitFor()
}

/**
 * Take back a request to join the group, from the group menu's "Cancel"
 * button, and wait for it to be removed and the button to go.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const cancelMembershipRequest = async function(page) {
    const buttonLocator = getMembershipButton(page, 'Cancel')
    const cancelled = waitForMembershipChange(page, 'DELETE')
    await buttonLocator.click()
    await cancelled
    await buttonLocator.waitFor({ state: 'detached' })
}

/**
 * Accept an invitation to the group, from the group menu's "Accept" button,
 * and wait for the membership to be saved and the button to go: a member
 * isn't offered it.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const acceptInvitation = async function(page) {
    const buttonLocator = getMembershipButton(page, 'Accept')
    const accepted = waitForMembershipChange(page, 'PATCH')
    await buttonLocator.click()
    await accepted
    await buttonLocator.waitFor({ state: 'detached' })
}

/**
 * Turn down an invitation to the group, from the group menu's "Reject"
 * button, and wait for it to be removed and the button to go.
 *
 * Turning down an invitation to a group the user can't otherwise see (a
 * Hidden Group) takes the group's page with it: it shows its 404 instead.
 *
 * @param {Page} page A window on the group's page.
 *
 * @returns {Promise<void>}
 */
const rejectInvitation = async function(page) {
    const buttonLocator = getMembershipButton(page, 'Reject')
    const rejected = waitForMembershipChange(page, 'DELETE')
    await buttonLocator.click()
    await rejected
    await buttonLocator.waitFor({ state: 'detached' })
}

/**
 * Open the post form, to post in the group, from the group menu's "Create"
 * button. Post what's in it with postLib.submitPost(page,
 * `/group/${group.slug}`): the form goes back to the group.
 *
 * @param {Page} page A window on the group's page.
 * @param {Group} group The group it's on.
 *
 * @returns {Promise<void>}
 */
const openGroupPostForm = async function(page, group) {
    await getGroupMenu(page).getByRole('button', { name: 'Create', exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/create' && url.searchParams.get('groupId') === group.id)
    await getGroupPostFormTextbox(page, group).waitFor()
}

/**
 * Get where a post in a group says it's waiting on the group's moderators:
 * 'pending' while it's held for approval, 'flagged' once it's been flagged.
 * A post that isn't waiting doesn't have it. Its title says what it is: a
 * link for the group's moderators, plain text for everyone else.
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
 * Get the post form's text box, when it's posting in `group`: it asks for a
 * post in the group, by its title, where postLib.getPostFormTextbox() asks
 * for one to the user's feed.
 *
 * @param {Page} page
 * @param {Group} group
 *
 * @returns {Locator}
 */
const getGroupPostFormTextbox = function(page, group) {
    return page.getByRole('combobox', { name: `Write a post in ${group.title}...`, exact: true })
}

// ============================================================================
// The group forms
// ============================================================================

/**
 * Open the form to create a group, from the "Create Group" button on the
 * Groups pages, and wait for it.
 *
 * @param {Page} page A window on one of the Groups pages ('/groups').
 *
 * @returns {Promise<void>}
 */
const openGroupForm = async function(page) {
    await page.getByRole('navigation', { name: 'Groups', exact: true })
        .getByRole('button', { name: 'Create Group', exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/groups/create')
    await getTitleField(page).waitFor()
}

/**
 * Open the form to create a subgroup of `group`, from the "Create Subgroup"
 * button on its Subgroups tab, and wait for it to load the parent.
 *
 * @param {Page} page A window on the group's Subgroups tab.
 * @param {Group} group The parent.
 *
 * @returns {Promise<void>}
 */
const openSubgroupForm = async function(page, group) {
    await page.getByRole('button', { name: 'Create Subgroup', exact: true }).click()
    await page.waitForURL((url) => url.pathname === '/groups/create' && url.searchParams.get('parentId') === group.id)
    await getTitleField(page).waitFor()
}

/**
 * Get the group form's "Title" field: in the form that creates a group, and
 * the one on its Settings tab.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getTitleField = function(page) {
    return page.getByRole('textbox', { name: 'Title', exact: true })
}

/**
 * Get the group form's "URL" field, which the form that creates a group
 * fills in from the title until it's edited.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getUrlField = function(page) {
    return page.getByRole('textbox', { name: 'URL', exact: true })
}

/**
 * Get the group form's "Short Description" field.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getShortDescriptionField = function(page) {
    return page.getByRole('textbox', { name: 'Short Description', exact: true })
}

/**
 * Get the group form's "About" field.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getAboutField = function(page) {
    return page.getByRole('textbox', { name: 'About', exact: true })
}

/**
 * Get the choices the form that creates a group offers for who can see it:
 * 'Public', 'Private' and 'Hidden', or, for a subgroup, the kinds its parent
 * allows.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getVisibilityControl = function(page) {
    return page.getByRole('radiogroup', { name: 'Visibility', exact: true })
}

/**
 * Get the choices a group form offers for who can post in the group:
 * 'Anyone', 'Members', 'Require Approval' and 'Restricted'. The form that
 * creates a group has them, and so does the dialog the Settings tab's
 * "Change Posting Permissions" button opens.
 *
 * @param {Page|Locator} scope The page, or the dialog.
 *
 * @returns {Locator}
 */
const getPostingPermissionsControl = function(scope) {
    return scope.getByRole('radiogroup', { name: 'Posting Permissions', exact: true })
}

/**
 * Choose who can see the group being created: 'Public', 'Private',
 * 'Hidden', 'Open to Group Members', ...
 *
 * @param {Page} page
 * @param {string} visibility
 *
 * @returns {Promise<void>}
 */
const chooseVisibility = async function(page, visibility) {
    await getVisibilityControl(page).getByRole('radio', { name: visibility, exact: true }).check()
}

/**
 * Get the group form's "Upload Image" button, which it offers until an image
 * is attached.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getUploadImageButton = function(page) {
    return page.getByRole('button', { name: 'Upload Image', exact: true })
}

/**
 * Get the button that takes the attached image off the group form, or, on
 * the Settings tab, the group's image, so another can be uploaded.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getRemoveImageButton = function(page) {
    return page.getByRole('button', { name: 'Remove Image', exact: true })
}

/**
 * Get the image attached to the group form, which the crop tool is over.
 * Found inside the crop tool, by its class: it's a library's
 * (react-image-crop), with no role or name of its own. The tool's mask is
 * an image too, an <svg>, so this is the <img>.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDraftImage = function(page) {
    return page.locator('.ReactCrop img')
}

/**
 * Get the crop tool's box over the attached image: the part of it the
 * group's image will be. Found by class, like getDraftImage().
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getCropBox = function(page) {
    return page.locator('.ReactCrop__crop-selection')
}

/**
 * Get where the crop box is over the attached image, as the form sends it to
 * be cropped: { x, y, width, height }, in pixels of the image as it's shown.
 * A value, read from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<Object>}
 */
const getCropBoxPosition = async function(page) {
    const image = await getDraftImage(page).boundingBox()
    const box = await getCropBox(page).boundingBox()
    return {
        x: box.x - image.x,
        y: box.y - image.y,
        width: box.width,
        height: box.height
    }
}

/**
 * Attach the image `media` to a group form, with its "Upload Image" button,
 * and wait for it to be uploaded and processed, and for the crop tool to be
 * offered over it. Until the image has loaded, the form keeps the crop tool
 * off the page.
 *
 * If uploading or processing it fails, the form says so, and this throws
 * with what it said rather than waiting out the timeout.
 *
 * @param {Page} page
 * @param {Object} media From getMedia(key): an image.
 *
 * @returns {Promise<void>}
 */
const attachGroupImage = async function(page, media) {
    await chooseFiles(page, getUploadImageButton(page), [ media.path ])

    const cropBoxLocator = getCropBox(page)
    const failedLocator = page.getByRole('alert').filter({ hasText: /failed to upload|failed to process|Failed to crop/i })
    await cropBoxLocator.or(failedLocator).first().waitFor({ timeout: config.MEDIA_TIMEOUT })
    if ( await failedLocator.count() > 0 ) {
        throw new Error(`Attaching ${media.name} failed. The form says: "${await failedLocator.first().innerText()}"`)
    }

    await eventually(async () => {
        const box = await cropBoxLocator.boundingBox()
        if ( box === null || box.x < 0 || box.y < 0 ) {
            throw new Error(`The crop tool hasn't been shown over ${media.name}.`)
        }
    }, { timeout: config.MEDIA_TIMEOUT })
}

/**
 * Drag the crop box `dx` pixels right and `dy` down, with the mouse, and wait
 * for it to have moved. It stops at the image's edges.
 *
 * @param {Page} page
 * @param {number} dx
 * @param {number} dy
 *
 * @returns {Promise<void>}
 */
const moveCropBox = async function(page, dx, dy) {
    const before = await getCropBox(page).boundingBox()
    const x = before.x + before.width / 2
    const y = before.y + before.height / 2

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 10 })
    await page.mouse.up()

    await eventually(async () => {
        const after = await getCropBox(page).boundingBox()
        if ( after.x === before.x && after.y === before.y ) {
            throw new Error(`The crop box didn't move from (${before.x}, ${before.y}).`)
        }
    })
}

/**
 * Get the group form's "Submit" button.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getSubmitButton = function(page) {
    return page.getByRole('button', { name: 'Submit', exact: true })
}

/**
 * Get the dialog a group form shows when the server refuses what it sent:
 * 'Create Group failed.', with the server's reason.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getFormErrorDialog = function(page) {
    return page.getByRole('dialog').filter({ hasText: /failed/ })
}

/**
 * Submit the form on `page`, and wait for it to go to the group's page,
 * `path`. With an image attached, the form first crops it, and the image is
 * processed again, before the group is saved.
 *
 * If the server refuses it, the form says so, and this throws with what it
 * said.
 *
 * @param {Page} page
 * @param {string} path Where the form goes once it's saved the group.
 *
 * @returns {Promise<void>}
 */
const submitAndWaitFor = async function(page, path) {
    const errorLocator = getFormErrorDialog(page)
    await getSubmitButton(page).click()

    await Promise.race([
        page.waitForURL((url) => url.pathname === path, { timeout: config.MEDIA_TIMEOUT }),
        errorLocator.waitFor({ timeout: config.MEDIA_TIMEOUT }).then(async () => {
            throw new Error(`The group form wasn't saved. It says: "${await errorLocator.innerText()}"`)
        })
    ])
    await waitForGroupPage(page)
}

/**
 * Submit the form that creates a group, and wait for the new group's page.
 * The group's URL is what's in the form's URL field, in lowercase.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const submitGroupForm = async function(page) {
    const slug = (await getUrlField(page).inputValue()).trim().toLowerCase()
    await submitAndWaitFor(page, `/group/${slug}`)
}

/**
 * Submit the form on a group's Settings tab, and wait for it to go back to
 * the group's page.
 *
 * @param {Page} page A window on the group's Settings tab.
 *
 * @returns {Promise<void>}
 */
const saveGroupSettings = async function(page) {
    const path = new URL(page.url()).pathname.replace(/\/settings$/, '')
    await submitAndWaitFor(page, path)
}

/**
 * Change who can post in the group, from the Settings tab's "Change Posting
 * Permissions" button, to 'Anyone', 'Members', 'Require Approval' or
 * 'Restricted', and wait for the change to be saved.
 *
 * @param {Page} page A window on the group's Settings tab.
 * @param {string} permissions
 *
 * @returns {Promise<void>}
 */
const changePostingPermissions = async function(page, permissions) {
    await page.getByRole('button', { name: 'Change Posting Permissions', exact: true }).click()

    const dialogLocator = page.getByRole('dialog').filter({ has: getPostingPermissionsControl(page) })
    await getPostingPermissionsControl(dialogLocator).getByRole('radio', { name: permissions, exact: true }).check()

    const saved = page.waitForResponse((response) => response.request().method() === 'PATCH'
        && /\/group\/[^/]+$/.test(new URL(response.url()).pathname))
    await dialogLocator.getByRole('button', { name: 'Submit', exact: true }).click()

    const response = await saved
    if ( ! response.ok() ) {
        throw new Error(`Changing the posting permissions to '${permissions}' failed: ${response.status()} ${await response.text()}`)
    }
    await dialogLocator.waitFor({ state: 'detached' })
}

/**
 * Get the confirmation the Settings tab asks for before it deletes the
 * group.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getDeleteGroupDialog = function(page) {
    return page.getByRole('alertdialog').filter({ hasText: 'Are you sure you want to delete this group?' })
}

/**
 * Delete the group, from the Settings tab's "Delete Group" button, confirming
 * that's what the user wants, and wait for it to be deleted.
 *
 * The Settings tab means to go to the Groups page once the group is gone,
 * but the group's page notices first, and shows its 404 in its place: check
 * where the page is, if it matters, after.
 *
 * @param {Page} page A window on the group's Settings tab.
 *
 * @returns {Promise<void>}
 */
const deleteGroup = async function(page) {
    const deleted = page.waitForResponse((response) => response.request().method() === 'DELETE'
        && /\/group\/[^/]+$/.test(new URL(response.url()).pathname))
    await page.getByRole('button', { name: 'Delete Group', exact: true }).click()
    await getDeleteGroupDialog(page).getByRole('button', { name: 'Yes', exact: true }).click()

    const response = await deleted
    if ( ! response.ok() ) {
        throw new Error(`Deleting the group failed: ${response.status()} ${await response.text()}`)
    }
}

// ============================================================================
// Lists of groups
// ============================================================================

/**
 * Wait for the list of groups on the page (Your Groups, Discover Groups, or
 * a group's Subgroups tab) to have loaded: its header counts the groups ('0
 * Groups', '1 to 3 of 3 Groups') once it has them.
 *
 * After something that reloads the list (a search, a sort), wait for that
 * first: until it reloads, the old list is still there.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const waitForGroupList = async function(page) {
    await page.getByText(/^(0 Groups|\d+ to \d+ of \d+ Groups)$/).waitFor()
}

/**
 * Get the list's header: how many groups it has ('0 Groups', '1 to 3 of 3
 * Groups').
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupListCount = function(page) {
    return page.getByText(/^(0 Groups|\d+ to \d+ of \d+ Groups)$/)
}

/**
 * Get `group`'s badge in the list of groups in `scope`, found by the link to
 * the group, by its URL. Found by class: a badge is a plain block of the
 * list, with no role or name.
 *
 * @param {Page|Locator} scope
 * @param {Group} group
 *
 * @returns {Locator}
 */
const getGroupBadge = function(scope, group) {
    const page = typeof scope.page === 'function' ? scope.page() : scope
    return scope.locator('.group-badge').filter({ has: page.locator(`a[href="/group/${group.slug}"]`) })
}

/**
 * Get the URLs (slugs) of the groups in the list on the page, in the order
 * it shows them. A value, read from the page.
 *
 * @param {Page} page
 *
 * @returns {Promise<string[]>}
 */
const getGroupSlugs = async function(page) {
    const links = await page.locator('.group-badge .group-badge__title a').evaluateAll((shown) => shown.map((link) => link.getAttribute('href')))
    return links.map((link) => link.replace(/^\/group\//, ''))
}

/**
 * Get how many members and posts a group's badge says it has: '1 members',
 * '2 posts'. A value, read from the page.
 *
 * @param {Locator} badgeLocator From getGroupBadge().
 *
 * @returns {Promise<Object>} { members, posts }, numbers.
 */
const getGroupCounts = async function(badgeLocator) {
    const stats = await badgeLocator.locator('.group-badge__stats').innerText()
    const members = /(\d+) members/.exec(stats)
    const posts = /(\d+) posts/.exec(stats)
    if ( members === null || posts === null ) {
        throw new Error(`Couldn't read the counts from the group's badge: "${stats}"`)
    }
    return { members: Number(members[1]), posts: Number(posts[1]) }
}

/**
 * Wait for the page to fetch a list of groups whose query `matches`, and fail
 * with what the server said if it couldn't.
 *
 * @param {Page} page
 * @param {Function} matches Given the request's query (URLSearchParams),
 * whether it's the one to wait for.
 *
 * @returns {Promise<Response>} A promise to await after the action that
 * makes the request.
 */
const waitForGroupQuery = function(page, matches) {
    return page.waitForResponse((response) => {
        const url = new URL(response.url())
        return response.request().method() === 'GET' && url.pathname.endsWith('/groups') && matches(url.searchParams)
    }).then(async (response) => {
        if ( ! response.ok() ) {
            throw new Error(`Fetching the groups failed: ${response.status()} ${await response.text()}`)
        }
        return response
    })
}

/**
 * Get the list of groups' search box.
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupSearchBox = function(page) {
    return page.getByRole('searchbox', { name: 'Search Groups', exact: true })
}

/**
 * Search the list of groups on the page for `text`, and wait for the list to
 * show what it finds. The server finds groups whose titles have `text` in
 * them, or are like it.
 *
 * @param {Page} page
 * @param {string} text
 *
 * @returns {Promise<void>}
 */
const searchGroups = async function(page, text) {
    const searched = waitForGroupQuery(page, (query) => query.get('title') === text)
    await getGroupSearchBox(page).fill(text)
    await searched
    await waitForGroupList(page)
}

/**
 * Clear the list of groups' search box, and wait for the list to show every
 * group again.
 *
 * @param {Page} page
 *
 * @returns {Promise<void>}
 */
const clearGroupSearch = async function(page) {
    const cleared = waitForGroupQuery(page, (query) => ! query.has('title'))
    await getGroupSearchBox(page).fill('')
    await cleared
    await waitForGroupList(page)
}

/**
 * Get the button that opens the list of groups' sort menu. Its name is the
 * sort it's showing: 'Sort: Recent Activity', 'Sort: Most Members', ...
 *
 * @param {Page} page
 *
 * @returns {Locator}
 */
const getGroupSortButton = function(page) {
    return page.getByRole('button', { name: /^Sort: / })
}

// The sort menu's choices, and what the list asks the server for.
const SORTS = {
    'Relevance': 'relevance',
    'Recent Activity': 'recent',
    'Most Activity': 'active',
    'Most Members': 'biggest',
    'Newest': 'newest'
}

/**
 * Sort the list of groups on the page by 'Recent Activity', 'Most Activity',
 * 'Most Members' or 'Newest', and wait for the list to reload in that order.
 *
 * @param {Page} page
 * @param {string} sort
 *
 * @returns {Promise<void>}
 */
const chooseGroupSort = async function(page, sort) {
    if ( ! ( sort in SORTS ) ) {
        throw new Error(`There's no sort '${sort}': choose one of ${Object.keys(SORTS).join(', ')}.`)
    }

    const sorted = waitForGroupQuery(page, (query) => query.get('sort') === SORTS[sort])
    await getGroupSortButton(page).click()
    await page.getByRole('menuitem', { name: sort, exact: true }).click()
    await sorted
    await waitForGroupList(page)
}

module.exports = {
    uniqueTag: uniqueTag,

    getGroupNotFoundError: getGroupNotFoundError,
    getGroupProfile: getGroupProfile,
    getGroupTitle: getGroupTitle,
    getShortDescription: getShortDescription,
    getPostingPermissions: getPostingPermissions,
    getGroupImage: getGroupImage,
    getPrivateContentMessage: getPrivateContentMessage,
    getAboutSection: getAboutSection,
    getAboutText: getAboutText,
    waitForGroupPage: waitForGroupPage,
    openGroup: openGroup,

    getGroupMenu: getGroupMenu,
    followGroupLink: followGroupLink,
    getMembershipButton: getMembershipButton,
    getMembershipButtonNames: getMembershipButtonNames,
    getMoreButton: getMoreButton,
    getMoreMenuItems: getMoreMenuItems,
    openMoreMenu: openMoreMenu,
    chooseMoreAction: chooseMoreAction,
    waitForMembershipChange: waitForMembershipChange,
    joinGroup: joinGroup,
    getLeaveGroupDialog: getLeaveGroupDialog,
    leaveGroup: leaveGroup,
    requestMembership: requestMembership,
    cancelMembershipRequest: cancelMembershipRequest,
    acceptInvitation: acceptInvitation,
    rejectInvitation: rejectInvitation,
    openGroupPostForm: openGroupPostForm,
    getGroupPostFormTextbox: getGroupPostFormTextbox,
    getPostModerationStatus: getPostModerationStatus,

    openGroupForm: openGroupForm,
    openSubgroupForm: openSubgroupForm,
    getTitleField: getTitleField,
    getUrlField: getUrlField,
    getShortDescriptionField: getShortDescriptionField,
    getAboutField: getAboutField,
    getVisibilityControl: getVisibilityControl,
    getPostingPermissionsControl: getPostingPermissionsControl,
    chooseVisibility: chooseVisibility,
    getUploadImageButton: getUploadImageButton,
    getRemoveImageButton: getRemoveImageButton,
    getDraftImage: getDraftImage,
    getCropBox: getCropBox,
    getCropBoxPosition: getCropBoxPosition,
    attachGroupImage: attachGroupImage,
    moveCropBox: moveCropBox,
    getSubmitButton: getSubmitButton,
    getFormErrorDialog: getFormErrorDialog,
    submitGroupForm: submitGroupForm,
    saveGroupSettings: saveGroupSettings,
    changePostingPermissions: changePostingPermissions,
    getDeleteGroupDialog: getDeleteGroupDialog,
    deleteGroup: deleteGroup,

    waitForGroupList: waitForGroupList,
    getGroupListCount: getGroupListCount,
    getGroupBadge: getGroupBadge,
    getGroupSlugs: getGroupSlugs,
    getGroupCounts: getGroupCounts,
    getGroupSearchBox: getGroupSearchBox,
    searchGroups: searchGroups,
    clearGroupSearch: clearGroupSearch,
    getGroupSortButton: getGroupSortButton,
    chooseGroupSort: chooseGroupSort
}
