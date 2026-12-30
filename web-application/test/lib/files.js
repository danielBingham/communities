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
 * Uploading media through the API, for posts that start a test with images
 * or a video. Posts made with them: createPost(session, userId, { files: [
 * file.id ] }) in posts.js.
 *
 * An upload is three steps, as the client does it: create the File (POST
 * /files), upload its content (POST /upload/:id/image or /video), and wait
 * for the worker to process it (resize the image, or transcode the video),
 * when its state is 'ready'. uploadMedia() does all three; the others do one
 * each, for tests of the endpoints themselves.
 ******************************************************************************/

const fs = require('node:fs')
const crypto = require('node:crypto')

const { fetchEndpoint } = require('./fetchEndpoint')
const { getMedia } = require('./fixtures/media')

/**
 * Create the File for a media file, ready to be uploaded to. Returns the raw
 * response, without throwing on a refusal, so a test can assert on its status.
 *
 * @param {Object} session The user's session, from loginAs().
 * @param {string} userId The user's id.
 * @param {Object} media From getMedia().
 * @param {Object} [fields={}] Fields of the File to set, or to change from
 * what the client sends. One that's undefined is left out.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`,
 * and the File's `id`.
 */
const postFile = async function(session, userId, media, fields = {}) {
    const file = {
        id: crypto.randomUUID(),
        userId: userId,
        type: media.mimetype,
        kind: media.kind,
        mimetype: media.mimetype,
        state: 'pending',
        ...fields
    }
    const response = await fetchEndpoint('POST', '/files', { session: session, body: [ file ] })
    return { ...response, id: file.id }
}

/**
 * Upload a media file's content to a File. Returns the raw response, without
 * throwing on a refusal, so a test can assert on its status.
 *
 * @param {Object} session From loginAs(), or initialize() for none.
 * @param {string} id The File's id.
 * @param {Object} media From getMedia() or getCorruptedMedia().
 * @param {string} [kind=media.kind] The endpoint to upload it to: 'image' or
 * 'video'. getCorruptedMedia()'s don't have a kind of their own.
 *
 * @returns {Promise<Object>} fetchEndpoint()'s `{ status, ok, content, raw }`.
 */
const uploadToFile = async function(session, id, media, kind = media.kind) {
    const content = media.buffer
        ? new Blob([ media.buffer ], { type: media.mimeType })
        : await fs.openAsBlob(media.path, { type: media.mimetype })

    const form = new FormData()
    form.append('file', content, media.name)
    return await fetchEndpoint('POST', `/upload/${encodeURIComponent(id)}/${kind}`, {
        session: session,
        form: form
    })
}

/**
 * Wait for the worker to finish with a File that's been uploaded to, and
 * return it. Throws if it takes too long.
 *
 * @param {Object} session A session of a user who can view the File.
 * @param {string} id The File's id.
 * @param {Object} [options={}]
 * @param {number} [options.timeout=180000] Milliseconds to wait. Videos take a
 * while.
 *
 * @returns {Promise<File>} Its state is 'ready' or 'error'.
 */
const waitForProcessing = async function(session, id, { timeout = 180000 } = {}) {
    const deadline = Date.now() + timeout
    while ( true ) {
        const response = await fetchEndpoint('GET', `/file/${encodeURIComponent(id)}`, { session: session })
        if ( ! response.ok ) {
            throw new Error(`Failed to get File(${id}): ${response.status} ${JSON.stringify(response.content)}`)
        }

        const file = response.content.entity
        if ( file.state === 'ready' || file.state === 'error' ) {
            return file
        } else if ( Date.now() > deadline ) {
            throw new Error(`File(${id}) wasn't processed within ${timeout} ms: it's still '${file.state}'.`)
        }

        await new Promise((resolve) => setTimeout(resolve, 250))
    }
}

/**
 * Upload the media file with this key (see fixtures/media.js) as the user,
 * wait for it to be processed, and return the File.
 *
 * @param {Object} session  The user's session, from loginAs().
 * @param {string} userId   The user's id.
 * @param {string} key      The media's key: 'image-1', 'video', ...
 * @param {Object} options
 * @param {number} options.timeout  Milliseconds to wait for processing.
 * Videos take a while: 3 minutes by default.
 */
const uploadMedia = async function(session, userId, key, { timeout = 180000 } = {}) {
    const media = getMedia(key)

    const created = await postFile(session, userId, media)
    if ( ! created.ok ) {
        throw new Error(`Failed to create File for '${media.name}': ${created.status} ${JSON.stringify(created.content)}`)
    }

    const uploaded = await uploadToFile(session, created.id, media)
    if ( ! uploaded.ok ) {
        throw new Error(`Failed to upload '${media.name}': ${uploaded.status} ${JSON.stringify(uploaded.content)}`)
    }

    const file = await waitForProcessing(session, created.id, { timeout: timeout })
    if ( file.state === 'error' ) {
        throw new Error(`'${media.name}' failed to process.`)
    }
    return file
}

module.exports = {
    postFile: postFile,
    uploadToFile: uploadToFile,
    waitForProcessing: waitForProcessing,
    uploadMedia: uploadMedia
}
