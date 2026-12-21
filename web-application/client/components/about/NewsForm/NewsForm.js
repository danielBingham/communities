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
import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { TrashIcon } from '@heroicons/react/24/outline'

import * as shared from '@communities/shared'

import logger from '/logger'

import { isLocalStorageAvailable } from '/lib/localStorage'
import { findPersonByName } from '/lib/news'

import { useLocalStorage } from '/lib/hooks/useLocalStorage'
import { useRequest } from '/lib/hooks/useRequest'
import { useNews } from '/lib/hooks/News'

import { postNews, patchNews, deleteNews } from '/state/News'

import AreYouSure from '/components/AreYouSure'
import Button from '/components/ui/Button'
import Input from '/components/ui/Input'
import { Radio, RadioOption } from '/components/ui/Radio'
import { TextBox } from '/components/ui/TextBox'
import Spinner from '/components/Spinner'
import Error404 from '/components/errors/Error404'
import { RequestErrorModal, RequestErrorContent } from '/components/errors/RequestError'

import './NewsForm.css'

const schema = new shared.schema.NewsSchema()

/**
 * Today's date, written 'MM/DD/YYYY'.
 */
const getToday = function() {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${month}/${day}/${now.getFullYear()}`
}

const describeErrors = function(errors) {
    return errors.length > 0 ? errors.map((error) => error.message).join(' ') : null
}

/**
 * The local storage key for one field of a draft.  New posts share a single
 * draft, and each post being edited has its own, like PostForm's drafts.
 *
 * @param {string} slug     The slug of the post being edited, or undefined
 * for a new post.
 * @param {string} field    The field.
 *
 * @return {string} The key.
 */
const getDraftKey = function(slug, field) {
    return slug ? `news.draft[${slug}].${field}` : `news.draft.${field}`
}

/**
 * Remove a post's draft from local storage, for when the form that holds it
 * is already gone.
 *
 * @param {string} slug     The slug of the post, or undefined for a new post.
 */
const removeDraft = function(slug) {
    if ( ! isLocalStorageAvailable() ) {
        return
    }

    for(const field of [ 'title', 'date', 'summary', 'content', 'author' ]) {
        try {
            localStorage.removeItem(getDraftKey(slug, field))
        } catch (error) {
            logger.error(error)
        }
    }
}

/**
 * Where to go when the form is cancelled: `origin`, when it's a path within
 * Communities, or `fallback`.
 */
const getCancelPath = function(origin, fallback) {
    if ( typeof origin === 'string' && origin.startsWith('/') && ! origin.startsWith('//') ) {
        return origin
    }

    return fallback
}

/**
 * The authors a post can be given: `authors`, the people with photos for
 * their bylines, then anyone else the post could be from without being one
 * of them (the author of the post being edited, or the admin writing a new
 * one), who'd have no photo.
 *
 * @param {Object[]} authors    The people with photos, each with a `name` and
 * `role`.
 * @param {string[]} others     Other names the post could be from.
 *
 * @return {Object[]} The choices, each with a `name` and an `explanation`.
 */
const getAuthorChoices = function(authors, others) {
    const choices = authors.map((person) => ({ name: person.name, explanation: person.role }))

    for(const name of others) {
        if ( typeof name === 'string' && name !== '' && ! choices.some((choice) => choice.name === name) ) {
            choices.push({ name: name, explanation: `Not on the Team page, so the byline won't have a photo.` })
        }
    }

    return choices
}

/**
 * The form itself.  Rendered by NewsForm once the post being edited, if
 * there is one, has loaded, so the draft can start from its values.
 *
 * @param {object} news     The post being edited, or null for a new post.
 * @param {Object[]} authors    The people who can be a post's author, with
 * photos for their bylines.
 * @param {string} origin   (Optional) Where to go if the form is cancelled.
 * @param {function} onDelete   (Optional) Deletes the post being edited,
 * once the admin has confirmed it.
 */
const NewsFormFields = function({ news, authors, origin, onDelete }) {
    const isEdit = news !== null

    const currentUser = useSelector((state) => state.authentication.currentUser)

    // A new post starts out from whoever of `authors` the admin is, by their
    // account's name, or from that name when they aren't one of them.  An
    // edit starts from the post's author.
    const accountName = currentUser?.name ?? ''
    const accountAuthor = findPersonByName(authors, accountName)
    const startingAuthor = isEdit ? news.author : (accountAuthor ? accountAuthor.name : accountName)

    const [ title, setTitle ] = useLocalStorage(getDraftKey(news?.slug, 'title'), isEdit ? news.title : '')
    const [ date, setDate ] = useLocalStorage(getDraftKey(news?.slug, 'date'), isEdit ? news.date : getToday())
    // Posts written before posts had summaries don't have one.
    const [ summary, setSummary ] = useLocalStorage(getDraftKey(news?.slug, 'summary'), isEdit ? (news.summary ?? '') : '')
    const [ content, setContent ] = useLocalStorage(getDraftKey(news?.slug, 'content'), isEdit ? news.content : '')
    const [ author, setAuthor ] = useLocalStorage(getDraftKey(news?.slug, 'author'), startingAuthor)

    const authorChoices = getAuthorChoices(authors, [ startingAuthor, author ])

    const [ titleErrors, setTitleErrors ] = useState(null)
    const [ dateErrors, setDateErrors ] = useState(null)
    const [ summaryErrors, setSummaryErrors ] = useState(null)
    const [ contentErrors, setContentErrors ] = useState(null)
    const [ slugErrors, setSlugErrors ] = useState(null)

    const [ areYouSure, setAreYouSure ] = useState(false)
    const [ confirmDelete, setConfirmDelete ] = useState(false)

    const [ request, makeRequest ] = useRequest()

    const navigate = useNavigate()

    // A post's slug is its URL, so it's generated once, when the post is
    // created, and doesn't change when it's edited.
    const slug = isEdit ? news.slug : shared.lib.news.generateNewsSlug(date, title)

    const cancelPath = getCancelPath(origin, isEdit ? `/about/news/${encodeURIComponent(news.slug)}` : '/admin')

    /**
     * Check the form's fields, showing any errors.
     *
     * @param {string} field    (Optional) Only check this field.  Checks them
     * all when it isn't given.
     * @param {object} values   (Optional) The values to check, for when one
     * has just changed.  Defaults to the form's current values.
     *
     * @return {boolean} Whether the checked fields are valid.
     */
    const validate = function(field, values) {
        const current = { title: title, date: date, summary: summary, content: content, ...values }

        let titleValidationErrors = []
        if ( ! field || field === 'title' ) {
            titleValidationErrors = schema.properties.title.validate(current.title, undefined, 'create')
            setTitleErrors(describeErrors(titleValidationErrors))
        }

        let dateValidationErrors = []
        if ( ! field || field === 'date' ) {
            dateValidationErrors = schema.properties.date.validate(current.date, undefined, 'create')
            setDateErrors(describeErrors(dateValidationErrors))
        }

        let summaryValidationErrors = []
        if ( ! field || field === 'summary' ) {
            summaryValidationErrors = schema.properties.summary.validate(current.summary, undefined, 'create')
            setSummaryErrors(describeErrors(summaryValidationErrors))
        }

        let contentValidationErrors = []
        if ( ! field || field === 'content' ) {
            contentValidationErrors = schema.properties.content.validate(current.content, undefined, 'create')
            setContentErrors(describeErrors(contentValidationErrors))
        }

        // The slug is generated, so its errors are the title's or date's
        // fault.  Only check it once those are fine, and only for new posts.
        let slugValidationErrors = []
        if ( ! isEdit && ! field && titleValidationErrors.length === 0 && dateValidationErrors.length === 0 ) {
            const currentSlug = shared.lib.news.generateNewsSlug(current.date, current.title)
            slugValidationErrors = schema.properties.slug.validate(currentSlug, undefined, 'create')
            setSlugErrors(slugValidationErrors.length > 0
                ? `We couldn't make a URL from that title and date.  Add some letters or numbers to the title.`
                : null)
        } else if ( field === 'title' || field === 'date' ) {
            setSlugErrors(null)
        }

        return titleValidationErrors.length === 0
            && dateValidationErrors.length === 0
            && summaryValidationErrors.length === 0
            && contentValidationErrors.length === 0
            && slugValidationErrors.length === 0
    }

    /**
     * Update a field.  When it's showing an error, check it again as it's
     * edited, so the error goes away as soon as it's fixed rather than when
     * the field loses focus (which would move the submit button out from
     * under a click).
     */
    const onChange = function(field, setValue, hasErrors) {
        return function(event) {
            setValue(event.target.value)

            if ( hasErrors ) {
                validate(field, { [field]: event.target.value })
            }
        }
    }

    /**
     * Whether the draft differs from what we started with: the post being
     * edited, or a blank new post.
     */
    const isDirty = function() {
        if ( isEdit ) {
            return title !== news.title || date !== news.date
                || summary !== (news.summary ?? '') || content !== news.content
                || author !== news.author
        }

        return title !== '' || date !== getToday() || summary !== '' || content !== ''
            || author !== startingAuthor
    }

    /**
     * Discard the draft, removing it from local storage.
     */
    const clearDraft = function() {
        setTitle('')
        setDate('')
        setSummary('')
        setContent('')
        setAuthor('')

        setTitleErrors(null)
        setDateErrors(null)
        setSummaryErrors(null)
        setContentErrors(null)
        setSlugErrors(null)

        setAreYouSure(false)
    }

    const onSubmit = function(event) {
        event.preventDefault()

        if ( ! validate() ) {
            return
        }

        if ( isEdit ) {
            makeRequest(patchNews({
                slug: news.slug,
                title: title,
                date: date,
                author: author,
                summary: summary,
                content: content
            }))
        } else {
            makeRequest(postNews({
                title: title,
                slug: slug,
                date: date,
                author: author,
                summary: summary,
                content: content
            }))
        }
    }

    const cancel = function() {
        clearDraft()
        navigate(cancelPath)
    }

    const handleCancel = function() {
        if ( isDirty() ) {
            setAreYouSure(true)
        } else {
            cancel()
        }
    }

    useEffect(() => {
        if ( request?.state === 'fulfilled' ) {
            clearDraft()
            navigate(`/about/news/${encodeURIComponent(request.response.body.entity.slug)}`)
        }
    }, [ request ])

    let baseError = null
    if ( titleErrors !== null || dateErrors !== null || summaryErrors !== null || contentErrors !== null || slugErrors !== null ) {
        baseError = (<span>One or more fields has an invalid value.  Please fix the error and try again!</span>)
    }

    const inProgress = request?.state === 'pending'

    return (
        <div className="news-form">
            <form onSubmit={onSubmit}>
                <Input
                    name="title"
                    type="text"
                    label="Title"
                    value={title}
                    className="news-form__title"
                    maxLength={511}
                    onBlur={(event) => validate('title')}
                    onChange={onChange('title', setTitle, titleErrors !== null || slugErrors !== null)}
                    error={titleErrors}
                />
                <Input
                    name="date"
                    type="text"
                    label="Date"
                    explanation="The date of the post, written MM/DD/YYYY.  Posts are listed newest first."
                    placeholder="MM/DD/YYYY"
                    value={date}
                    className="news-form__date"
                    maxLength={10}
                    onBlur={(event) => validate('date')}
                    onChange={onChange('date', setDate, dateErrors !== null || slugErrors !== null)}
                    error={dateErrors}
                />
                <div className="news-form__url">
                    <span className="news-form__url__label">URL:</span> <span className="news-form__url__value">/about/news/{ slug }</span>
                    { isEdit && <div className="news-form__url__explanation">A post's URL doesn't change when its title or date do.</div> }
                    { slugErrors && <div className="news-form__url__error">{ slugErrors }</div> }
                </div>
                <TextBox
                    name="summary"
                    className="news-form__summary"
                    label="Summary"
                    explanation={`A sentence or two about the post, shown in link previews and search results.  ${summary.length} of ${shared.schema.NewsSchema.MAX_SUMMARY_LENGTH} characters.`}
                    value={summary}
                    maxLength={shared.schema.NewsSchema.MAX_SUMMARY_LENGTH}
                    onBlur={(event) => validate('summary')}
                    onChange={onChange('summary', setSummary, summaryErrors !== null)}
                    error={summaryErrors}
                />
                <TextBox
                    name="content"
                    className="news-form__content"
                    label="Content"
                    explanation="The body of the post, written in Markdown."
                    value={content}
                    onBlur={(event) => validate('content')}
                    onChange={onChange('content', setContent, contentErrors !== null)}
                    error={contentErrors}
                />
                <Radio
                    name="author"
                    title="Author"
                    className="news-form__author"
                    explanation="Who wrote the post.  The people on the Team page get their photo in the byline."
                >
                    { authorChoices.map((choice) => (
                        <RadioOption
                            key={choice.name}
                            name="author"
                            label={choice.name}
                            value={choice.name}
                            current={author}
                            explanation={choice.explanation}
                            onClick={(event) => setAuthor(choice.name)}
                        />
                    )) }
                </Radio>
                <div className="news-form__errors">{ baseError }</div>
                { inProgress && <Spinner /> }
                { ! inProgress && <div className="news-form__controls">
                    { isEdit && onDelete && <div className="news-form__controls__delete">
                        <Button type="warn" onClick={(event) => setConfirmDelete(true)}><TrashIcon /> Delete Post</Button>
                    </div> }
                    <Button onClick={(event) => handleCancel()}>Cancel</Button>
                    <input type="submit" name="submit" value={ isEdit ? 'Edit Post' : 'Post' } />
                </div> }
            </form>
            <AreYouSure
                isVisible={areYouSure}
                cancelLabel="Keep Editing"
                executeLabel={ isEdit ? 'Discard Edits' : 'Discard Post' }
                execute={cancel}
                cancel={() => setAreYouSure(false)}
            >
                <p>Are you sure you want to discard your { isEdit ? 'edits' : 'post' }?</p>
            </AreYouSure>
            { isEdit && onDelete && <AreYouSure
                isVisible={confirmDelete}
                executeLabel="Delete Post"
                execute={() => { setConfirmDelete(false); onDelete() }}
                cancel={() => setConfirmDelete(false)}
            >
                <p>Are you sure you want to delete "{ news.title }"?  This can't be undone.</p>
            </AreYouSure> }
            <RequestErrorModal message={ isEdit ? 'Attempt to edit news post' : 'Attempt to post news' } request={request} />
        </div>
    )
}

/**
 * Write a new post for the News page, or edit an existing one.  Site admins
 * only: the backend refuses everyone else.
 *
 * Modeled on PostForm: without a `slug` it writes a new post, and with one it
 * edits that post, starting from its values.  Either way the draft is kept in
 * local storage until it's posted or discarded, and once it's posted, the
 * form goes to the post.
 *
 * A new post's slug, which is its URL, is generated from its date and title,
 * and editing the post doesn't change it.  Its author is one of `authors`,
 * the people on the Team page, whose photos go in the bylines: a new post
 * starts out from whichever of them the admin's account is named for, or
 * from the account's own name if it's none of them.
 *
 * When editing, the form can also delete the post, after asking, and then
 * goes to the News page.
 *
 * @param {string} slug     (Optional) The slug of the post to edit.
 * @param {string} origin   (Optional) Where to go if the form is cancelled.
 * Defaults to the post being edited, or to /admin for a new post.
 * @param {Object[]} authors    (Optional) The people who can be a post's
 * author, each with a `name` and `role`.
 */
const NewsForm = function({ slug, origin, authors }) {
    // Deleting is done here rather than in NewsFormFields: a deleted post is
    // removed from state, which unmounts NewsFormFields before its request
    // could finish.
    const [ deleteRequest, makeDeleteRequest ] = useRequest()

    // Once the post is being deleted, don't ask for it again when it leaves
    // state.
    const [ news, request ] = useNews(slug, { skip: deleteRequest !== null })

    const navigate = useNavigate()

    useEffect(() => {
        if ( deleteRequest?.state === 'fulfilled' ) {
            removeDraft(slug)
            navigate('/about/news')
        }
    }, [ deleteRequest ])

    if ( deleteRequest?.state === 'pending' || deleteRequest?.state === 'fulfilled' ) {
        return ( <Spinner /> )
    }

    if ( slug ) {
        if ( news === null ) {
            return ( <Error404 /> )
        }

        if ( news === undefined ) {
            if ( request?.state === 'failed' ) {
                return ( <RequestErrorContent message="Attempt to retrieve news post" request={request} /> )
            }

            return ( <Spinner /> )
        }
    }

    // Keyed by slug, so going from one post's form to another's starts over
    // with the other post's draft.
    return (
        <>
            <NewsFormFields
                key={slug ?? ''}
                news={slug ? news : null}
                authors={authors ?? []}
                origin={origin}
                onDelete={ slug ? () => makeDeleteRequest(deleteNews(news)) : undefined }
            />
            <RequestErrorModal message="Attempt to delete news post" request={deleteRequest} />
        </>
    )
}

export default NewsForm
