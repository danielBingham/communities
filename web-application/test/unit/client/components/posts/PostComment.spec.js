/**
 * @jest-environment jsdom
 */
/******************************************************************************
 * A link to a comment: the comment it points to is scrolled to and
 * highlighted once it shows, and a link never crashes the page.
 ******************************************************************************/

jest.mock('/logger', () => ({
    __esModule: true,
    default: { error: jest.fn(), warn: jest.fn(), info: jest.fn(), debug: jest.fn(), verbose: jest.fn() }
}))

// The entities, as the hooks have loaded them.  A test changes them to load
// more, then renders again.
let mockEntities = null
jest.mock('/lib/hooks/feature', () => ({ useFeature: () => false }))
jest.mock('/lib/hooks/CommentReaction', () => ({ useCommentReactions: () => ({ likes: [] }) }))
jest.mock('/lib/hooks/Post', () => ({
    usePost: () => [ mockEntities.post, null ],
    usePostLink: () => '/user1/post-1'
}))
jest.mock('/lib/hooks/PostComment', () => ({ usePostComment: () => [ mockEntities.comment, null ] }))
jest.mock('/lib/hooks/User', () => ({ useUser: () => [ null, null ] }))
jest.mock('/lib/hooks/SiteModeration', () => ({
    useSiteModeration: (id) => [ id ? mockEntities.siteModeration : null, null ]
}))
jest.mock('/lib/hooks/GroupModeration', () => ({
    useGroupModeration: (groupId, id) => [ id ? mockEntities.groupModeration : null, null ]
}))

// The parts of a comment that aren't tested here.
jest.mock('/components/DateTag', () => () => <time>Today</time>)
jest.mock('/components/users/UserTag', () => () => <span>Test User2</span>)
jest.mock('/components/posts/PostComment/CommentReactions', () => ({
    CommentReactionButton: () => null,
    CommentReactionCount: () => null
}))
jest.mock('/components/posts/PostComment/PostCommentDotsMenu', () => () => null)
jest.mock('/components/posts/PostComment/PostCommentModeration', () => () => null)
jest.mock('/components/posts/TextWithMentions', () => ({ text }) => <p>{ text }</p>)

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'

import PostComment from '/components/posts/PostComment'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const COMMENT_ID = '7c0f4d8e-0000-4000-8000-000000000001'
const LINK = `/user1/post-1#comment-${COMMENT_ID}`

describe('PostComment', function() {

    let container = null
    let root = null
    let store = null

    // The ids of the elements that have been scrolled to, in order.
    let scrolledTo = null

    beforeEach(function() {
        scrolledTo = []
        // jsdom doesn't lay pages out, so it doesn't have scrollIntoView().
        window.HTMLElement.prototype.scrollIntoView = function() {
            scrolledTo.push(this.id)
        }

        mockEntities = {
            post: { id: 'post-1', groupId: 'group-1' },
            comment: {
                id: COMMENT_ID,
                postId: 'post-1',
                userId: 'user-2',
                content: 'A comment.',
                siteModerationId: null,
                groupModerationId: null
            },
            siteModeration: null,
            groupModeration: null
        }

        store = configureStore({
            reducer: {
                authentication: (state = { currentUser: { id: 'user-1' } }) => state
            }
        })

        container = document.createElement('div')
        document.body.appendChild(container)
        root = createRoot(container)
    })

    afterEach(async function() {
        await act(async () => root.unmount())
        container.remove()
        delete window.HTMLElement.prototype.scrollIntoView
    })

    /**
     * Render the comment on the page at `path`, or render it again with what
     * has loaded since.
     *
     * @param {string} path The page's path, with any hash.
     *
     * @returns {Promise<void>}
     */
    const renderAt = async function(path) {
        await act(async () => root.render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[ path ]}>
                    <PostComment postId="post-1" id={COMMENT_ID} />
                </MemoryRouter>
            </Provider>
        ))
    }

    const isHighlighted = () => container.querySelector('.post-comment').classList.contains('highlight')

    it('Should scroll to the comment a link points to, and highlight it', async function() {
        await renderAt(LINK)

        expect(scrolledTo).toEqual([ `comment-${COMMENT_ID}` ])
        expect(isHighlighted()).toBe(true)
    })

    it.each([
        '/user1/post-1',
        '/user1/post-1#comment-7c0f4d8e-0000-4000-8000-000000000002',
        `${LINK}?utm_source=newsletter`,
        '/user1/post-1#1',
        '/user1/post-1#100%'
    ])('Should show the comment, without highlighting it, for %s, which does not point to it', async function(path) {
        await renderAt(path)

        expect(container.textContent).toContain('A comment.')
        expect(scrolledTo).toEqual([])
        expect(isHighlighted()).toBe(false)
    })

    it.each([
        [ 'Site', 'approved' ],
        [ 'Site', 'rejected' ],
        [ 'Group', 'approved' ],
        [ 'Group', 'rejected' ]
    ])('Should wait for a comment\'s %s moderation (%s) to load, then scroll to it', async function(kind, status) {
        const name = kind === 'Site' ? 'siteModeration' : 'groupModeration'
        mockEntities.comment[`${name}Id`] = 'moderation-1'

        await renderAt(LINK)
        expect(container.querySelector('.post-comment')).toBe(null)
        expect(scrolledTo).toEqual([])

        mockEntities[name] = { id: 'moderation-1', status: status, reason: null }
        await renderAt(LINK)
        expect(scrolledTo).toEqual([ `comment-${COMMENT_ID}` ])
        expect(isHighlighted()).toBe(true)
    })
})
