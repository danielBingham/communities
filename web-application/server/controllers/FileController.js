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
const path = require('node:path')

const mime = require('mime')
const { v4: uuidv4 } = require('uuid')

const { FileService, ImageService, VideoService, LocalFileService, PermissionService, ValidationService, FileDAO, ServiceError } = require('@communities/backend')

const { schema } = require('@communities/shared')

const ControllerError = require('../errors/ControllerError')

module.exports = class FileController {

    constructor(core) {
        this.core = core

        this.database = core.database
        this.logger = core.logger
        this.config = core.config

        this.fileDAO = new FileDAO(core)

        this.fileService = new FileService(core)

        this.storage = core.storage
        this.local = new LocalFileService(core)

        this.videoService = new VideoService(core)
        this.imageService = new ImageService(core)

        this.permissionService = new PermissionService(core)
        this.validationService = new ValidationService(core)

        this.schema = new schema.FileSchema()
    }

    async getRelations(currentUser, results, requestedRelations) {
        return {}
    }

    /**
     * Put what a user has uploaded into storage, as the content of a File
     * that's waiting for it.
     *
     * A File only ever takes one upload, and only before it's on anything, so
     * what readers and moderators saw on a post, profile or group is what stays
     * on it. To replace a file, or to try again after one fails to process, the
     * user removes it and uploads a new one.
     *
     * @param {File} file The File to upload to, which the user may update.
     * @param {string} currentPath Where multer put the upload. It's removed if
     * this fails.
     *
     * @returns {Promise<string>} The path the upload is stored at. The File is
     * 'processing'.
     * @throws {ControllerError} 409 'conflict' if the File isn't 'pending', or is
     * already on a post, or a user's or group's picture.
     */
    async storeUpload(file, currentPath) {
        const isClaimed = await this.fileDAO.claimPendingFile(file.id)
        if ( isClaimed !== true ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(409, 'conflict',
                `Attempt to upload to File(${file.id}), which isn't 'pending', or is in use.`,
                `You can't upload to that file any more.  To replace it, remove it and upload a new one.`)
        }

        const filepath = this.fileService.getPath(file)
        try {
            await this.storage.uploadFile(currentPath, filepath)
        } catch (error) {
            // Nothing was stored, so the File is still waiting for its upload.
            await this.fileDAO.updateFile({ id: file.id, state: 'pending' })
            this.local.removeFile(currentPath)
            throw error
        }

        return filepath
    }

    /**
     * POST /upload/image
     *
     * Allows the user to upload an image, which can then be used by other
     * entities. The image goes to a File made with `POST /files`, which must
     * still be 'pending' (see storeUpload()).
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} request.file The file information, defined by multer.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async uploadImage(request, response) {
        const logger = request.logger ? request.logger : this.core.logger

        const currentPath = request.file.path
        const id = this.schema.properties.id.clean(request.params.id)

        logger.info(`Processing image upload: ${currentPath}`)

        const currentUser = request.session.user
        if ( ! currentUser ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(403, 'not-authorized', `Must have a logged in user to upload a file.`)
        }

        const mimetype = request.file.mimetype
        if ( ! ImageService.SUPPORTED_MIMETYPES.includes(mimetype) ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(400, 'invalid-type',
                `User(${request.session.user.id}) attempted to upload an invalid file of type ${mimetype}.`,
                `Unsupported file type.  Supported types are: ${ImageService.SUPPORTED_TYPES.join(',')}`)
        }

        const fileExtension = path.extname(request.file.originalname).toLowerCase()
        if ( ! ImageService.SUPPORTED_EXTENSIONS.includes(fileExtension) ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(400, 'invalid-type',
                `User(${request.session.user.id}) attempted to upload an invalid file of type ${mimetype}.`,
                `Unsupported file extension.  Supported extensions are: ${ImageService.SUPPORTED_EXTENSIONS.join(',')}`)
        }

        const existing = await this.fileDAO.getFileById(id)
        if ( existing === null ) {
            throw new ControllerError(404, 'not-found',
                `Attempt to upload to a File(${id}) that doesn't exist.`,
                `You attempted to upload to a File(${id}) that didn't exist.  Please create a pending file with 'POST /files' before attempting an upload.`)
        }

        if ( mimetype !== existing.mimetype ) {
            throw new ControllerError(400, 'invalid',
                `File uploaded with mismatched mimetype.`,
                `Mimetype of uploaded file does not match prepared file mimetype.`)
        }

        const canUpdateFile = await this.permissionService.can(currentUser, 'update', 'File', { file: existing })
        if ( canUpdateFile !== true) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to upload File(${existing.id}) belonging to User(${existing.userId}).`,
                `You may not upload to another user's file.`)
        }

        const filepath = await this.storeUpload(existing, currentPath)

        const file = {
            ...existing,
            type: mimetype,
            location: this.storage.location,
            filepath: filepath,
            state: 'processing',
            kind: mimetype.split('/')[0],
            mimetype: mimetype,
            variants: [ ]
        }

        await this.fileDAO.updateFile(file)

        const job = await this.core.queues['resize-image'].add({ session: { user: currentUser }, fileId: file.id }, { attempts: 3 })

        const filePatch = {
            id: file.id,
            jobId: job.id
        }
        await this.fileDAO.updateFile(filePatch)

        const entityResults = await this.fileDAO.selectFiles({
            where: 'files.id = $1',
            params: [ id ]
        })

        const entity = entityResults.dictionary[id]
        if ( ! entity ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(500, 'not-found', `Failed to select updated file ${id}.`)
        }

        this.local.removeFile(currentPath)

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(200).json({
            entity: entity,
            relations: relations
        })
    }

    /**
     * POST /upload/video
     *
     * Allows the user to upload a video, which can then be used by other
     * entities. The video goes to a File made with `POST /files`, which must
     * still be 'pending' (see storeUpload()).
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} request.file The file information, defined by multer.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async uploadVideo(request, response) {
        // We may need to switch off video uploads if they get too expensive.
        // This is here as a stop gap.
        if ( ! this.core.features.has('video-uploads') ) {
            throw new ControllerError(503, 'unsupported',
                `Video Uploads are not currently supported.`,
                `Video Uploads are not currently supported.`)
        }

        const logger = request.logger ? request.logger : this.core.logger

        const currentPath = request.file.path
        const id = this.schema.properties.id.clean(request.params.id)

        const currentUser = request.session.user
        if ( ! currentUser ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(403, 'not-authorized', `Must have a logged in user to upload a file.`)
        }


        logger.info(`Processing video upload: ${currentPath}`)


        const mimetype = request.file.mimetype
        if ( ! VideoService.SUPPORTED_MIMETYPES.includes(mimetype) ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(400, 'invalid-type',
                `User(${request.session.user.id}) attempted to upload an invalid video file of type ${mimetype}.`,
                `Unsupported video type.  Supported types are: ${VideoService.SUPPORTED_TYPES.join(',')}`)
        }

        const fileExtension = path.extname(request.file.originalname).toLowerCase()
        if ( ! VideoService.SUPPORTED_EXTENSIONS.includes(fileExtension) ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(400, 'invalid-type',
                `User(${request.session.user.id}) attempted to upload an invalid video file of type ${mimetype}.`,
                `Unsupported video extension.  Supported extensions are: ${VideoService.SUPPORTED_EXTENSIONS.join(',')}`)
        }

        const existing = await this.fileDAO.getFileById(id)
        if ( existing === null ) {
            throw new ControllerError(404, 'not-found',
                `Attempt to upload to a File(${id}) that doesn't exist.`,
                `You attempted to upload to a File(${id}) that didn't exist.  Please create a pending file with 'POST /files' before attempting an upload.`)
        }

        if ( mimetype !== existing.mimetype ) {
            throw new ControllerError(400, 'invalid',
                `File uploaded with mismatched mimetype.`,
                `Mimetype of uploaded file does not match prepared file mimetype.`)
        }

        const canUpdateFile = await this.permissionService.can(currentUser, 'update', 'File', { file: existing })
        if ( canUpdateFile !== true) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to upload File(${existing.id}) belonging to User(${existing.userId}).`,
                `You may not upload to another user's file.`)
        }

        const filepath = await this.storeUpload(existing, currentPath)

        await this.fileDAO.updateFile({
            id: id,
            state: 'processing',
            kind: mimetype.split('/')[0],
            mimetype: mimetype,
            type: mimetype,
            filepath: filepath,
            location: this.storage.location
        })

        const job = await this.core.queues['process-video'].add({ session: { user: currentUser }, fileId: id}, { attempts: 3 })

        await this.fileDAO.updateFile({
            id: id,
            jobId: job.id
        })

        const entityResults = await this.fileDAO.selectFiles({
            where: 'files.id = $1',
            params: [ id ]
        })

        const entity = entityResults.dictionary[id]
        if ( ! entity ) {
            this.local.removeFile(currentPath)
            throw new ControllerError(500, 'not-found', `Failed to select newly inserted file ${id}.`)
        }

        this.local.removeFile(currentPath)

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(200).json({
            entity: entity,
            relations: relations
        })
    }



    /**
     * POST /files
     *
     * Create an initial file to prepare for upload.  Used to create a file in
     * the pending state before begining the uploading and processing process.
     *
     * @param {Object} request  Standard Express request object.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async postFiles(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to view a file.`,
                `You must be authenticated to view a file.`)
        }


        if (request.body === undefined || request.body === null ) {
            throw new ControllerError(400, 'invalid',
                `File or files must be provided.`,
                `File or files must be provided.`)
        }

        const files = []
        if ( Array.isArray(request.body) ) {
            for(const file of request.body) {
                files.push(this.schema.clean(file))
            }
        } else {
            files.push(this.schema.clean(request.body))
        }

        // Validate all of the files before we insert any of them.
        for (const file of files) {
            const canCreateFile = await this.permissionService.can(currentUser, 'create', 'File', { file: file })
            if ( canCreateFile !== true ) {
                throw new ControllerError(403, 'not-authorized',
                    `User(${currentUser.id}) not authorized to create files.`,
                    `You are not authorized to create files.`)
            }

            const validationErrors = await this.validationService.validateFile(currentUser, file)
            if ( validationErrors.length > 0 ) {
                const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
                const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
                throw new ControllerError(400, 'invalid',
                    `User submitted an invalid file: ${logString}`,
                    errorString)

            }

            // A new File is always waiting for its upload, whatever the
            // request says, since it can only be uploaded to while it is.
            file.state = 'pending'
        }

        await this.fileDAO.insertFiles(files)
        const fileIds = files.map((f) => f.id)

        const entityResults = await this.fileDAO.selectFiles({ where: 'files.id = ANY($1::uuid[])', params: [ fileIds ] })

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(200).json({
            dictionary: entityResults.dictionary,
            relations: relations
        })
    }

    /**
     * GET /file/:id/source
     *
     * Get a signed link to the file, or one of its variants, for display.
     *
     * Responds with `sources`, the link by variant. Links run out, and one
     * signed with Pod Identity's credentials can't say when (see
     * S3Storage.getSignedUrl()), so the client asks for a new one when one
     * fails to load (web-application/client/components/files/File).
     *
     * @param {Object} request  Standard Express request object.
     * @param {int} request.params.id   The database id of the file we wish to get.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async getFileSource(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to view a file.`,
                `You must be authenticated to view a file.`)
        }

        const id = this.schema.properties.id.clean(request.params.id)
        let variant = request.query?.variant  // We don't need to clean this
        // because we're going to check it against a cleaned array.

        const results = await this.fileDAO.selectFiles({
            where: 'files.id = $1',
            params: [ id ]
        })

        const file = results.dictionary[id]
        if ( file === undefined || file === null ) {
            throw new ControllerError(404, 'not-found',
                `Failed to find File(${id}).`,
                `Failed to find File(${id}).`)
        }

        const canViewFile = await this.permissionService.can(currentUser, 'view', 'File', { file: file })
        if ( canViewFile !== true ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to view File(${id}) without permission.`,
                `Either that file doesn't exist or you don't have permission to view it.`)
        }

        if ( variant !== undefined && variant !== null && variant !== 'full' && ! file.variants?.includes(variant) ) {
            throw new ControllerError(404, 'not-found',
                `Failed to find variant, '${variant}', of File(${id}).`,
                `Failed to find variant, '${variant}', of File(${id}).`)
        }

        const path = this.fileService.getPath(file, variant)
        const hasFile = await this.storage.hasFile(path)
        if ( ! hasFile ) {
            throw new ControllerError(404, 'not-found',
                `Failed to find File(${id}) at path '${path}'.`,
                `Failed to find File(${id}) at path '${path}'.`)
        }

        const url = await this.storage.getSignedUrl(path)
        if ( url === null ) {
            throw new ControllerError(404, 'not-found',
                `Failed to find File(${id}) at path '${path}'.`,
                `Failed to file that file.`)
        }

        const relations = await this.getRelations(currentUser, results)

        response.status(200).json({
            entity: file,
            sources: {
                [variant]: url
            },
            relations: relations
        })
    }

    /**
     * GET /file/:id
     *
     * Get a file, with signed links to it and the variant asked for in
     * `sources`, as getFileSource() gives them.
     *
     * @param {Object} request  Standard Express request object.
     * @param {int} request.params.id   The database id of the file we wish to get.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async getFile(request, response) {
        const currentUser = request.session.user
        if ( ! currentUser ) {
            throw new ControllerError(401, 'not-authenticated',
                `User must be authenticated to view a file.`,
                `You must be authenticated to view a file.`)
        }

        const id = this.schema.properties.id.clean(request.params.id)

        const results = await this.fileDAO.selectFiles({
            where: 'files.id = $1',
            params: [ id ]
        })

        const file = results.dictionary[id]
        if ( file === undefined || file === null ) {
            throw new ControllerError(404, 'not-found',
                `Failed to find File(${id}).`,
                `File(${id}) not found.`)
        }

        const canViewFile = await this.permissionService.can(currentUser, 'view', 'File', { file: file })
        if ( canViewFile !== true ) {
            throw new ControllerError(404, 'not-found',
                `User(${currentUser.id}) attempting to view File(${id}) without permission.`,
                `Either that file doesn't exist or you don't have permission to view it.`)
        }

        const sources = {}

        // Files that haven't had their file uploaded yet will not have a
        // filepath.
        if ( file.filepath !== undefined && file.filepath !== null ) {
            const signedUrl = await this.storage.getSignedUrl(file.filepath)
            if ( signedUrl !== null ) {
                sources['full'] = signedUrl
            }
        }

        const variant = request.query?.variant
        if ( variant !== undefined && variant !== null && variant !== 'full' && file.variants?.includes(variant) ) {
            const path = this.fileService.getPath(file, variant)

            if ( path !== null && path !== undefined ) {
                sources[variant] = await this.storage.getSignedUrl(path)
            } else {
                request.logger.error(`Path for variant '${variant}' is null.`)
            }
        }

        const relations = await this.getRelations(currentUser, results)

        response.status(200).json({
            entity: file,
            sources: sources,
            relations: relations
        })
    }

    async patchFile(request, response) {
        const currentUser = request.session.user
        const fileId = this.schema.properties.id.clean(request.params.id)
        const filePatch = request.body

        if ( ! currentUser ) {
            throw new ControllerError(403, 'not-authorized',
                `Must have a logged in user to patch a file.`,
                `You must be authenticated to patch a file.`)
        }

        if ( fileId === null || fileId === undefined || fileId === '' ) {
            throw new ControllerError(400, 'invalid',
                `Missing File.id.`,
                `You must include the file.id in the resource route.`)
        }

        const file = await this.fileDAO.getFileById(fileId)

        // Validation: 1. File(:id) must exist.
        if ( file === null || file === undefined ) {
            throw new ControllerError(404, 'not-found',
                `File(${fileId}) not found!`,
                `File was not found.`)
        }

        const canUpdateFile = await this.permissionService.can(currentUser, 'update', 'File', { file: file })
        if ( canUpdateFile !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to update File(${file.id}), which they don't own.`,
                `You are not authorized to update that file.`)
        }

        if ( ! ( 'crop' in filePatch) || filePatch.crop === undefined || filePatch.crop === null ) {
            throw new ControllerError(400, 'invalid',
                `Attempt to patch File(${fileId}) missing crop.`,
                `Must include 'crop' object.`)
        }

        if ( ! ('dimensions' in filePatch) || filePatch.dimensions === undefined || filePatch.dimensions === null) {
            throw new ControllerError(400, 'invalid',
                `Attempt to patch File(${fileId}) missing original dimensions.`,
                `Must include the original dimensions of the object.`)
        }

        const crop = filePatch.crop
        if ( ! ('x' in crop) || ! ('y' in crop) || ! ('width' in crop) || ! ('height' in crop) ) {
            throw new ControllerError(400, 'invalid',
                `Missing element of 'crop' when PATCHing File(${fileId}).`,
                `Missing element of crop data. Need { x, y, width, height}.`)
        }

        const dimensions = filePatch.dimensions
        if ( ! ('width' in dimensions) || ! ('height' in dimensions) ) {
            throw new ControllerError(400, 'invalid',
                `Missing element of 'dimensions' when PATCHing FILE(${fileId}).`,
                `Missing element of dimension data. Need { width, height }.`)
        }

        try {
            await this.imageService.crop(file, crop, dimensions)
        } catch (error) {
            if ( error instanceof ServiceError ) {
                if ( error.type === 'validation-error' ) {
                    throw new ControllerError(400, 'invalid',
                        `Invalid crop dimensions.`,
                        `Invalid crop dimensions.`)
                } else if ( error.type === 'network-error' ) {
                    throw new ControllerError(500, 'network-error',
                        `Network error encountered while cropping file.`,
                        `A temporary network error occurred while cropping your image.  Please try again.  If the error persists, contact support.`)
                } else if ( error.type === 'processing-error' ) {
                    throw new ControllerError(400, 'processing-error',
                        `File(${file.id}) failed to process.`,
                        `Attempt to crop image failed. Image may have been invalid or corrupted in some way.`)
                } else {
                    throw error
                }
            } else {
                throw error
            }
        }

        // Before the job's queued, as for an upload. If the job finished first,
        // this would undo its 'ready', and the image couldn't be saved to a
        // profile or group.
        await this.fileDAO.updateFile({ id: fileId, state: 'processing' })

        const job = await this.core.queues['resize-image'].add({ session: { user: currentUser }, fileId: file.id }, { attempts: 3 })

        await this.fileDAO.updateFile({ id: fileId, jobId: job.id })

        const entityResults = await this.fileDAO.selectFiles({
            where: `files.id = $1`,
            params: [ file.id ]
        })

        const entity = entityResults.dictionary[file.id]
        if ( entity === undefined || entity === null ) {
            throw new ControllerError(500, 'not-found',
                `File(${file.id}) not found after update.`,
                `Something went wrong on the backend.`)
        }

        const url = await this.storage.getSignedUrl(file.filepath)

        const relations = await this.getRelations(currentUser, entityResults)

        response.status(200).json({
            entity: entity,
            sources: {
                ['full']: url
            },
            relations: relations
        })
    }


    /**
     * DELETE /file/:id
     *
     * Delete a file, remove it from the database and from file storage.
     *
     * @param {Object} request  Standard Express request object.
     * @param {int} request.params.id   The database id of the file we wish to delete.
     * @param {Object} response Standard Express response object.
     *
     * @returns {Promise}   Resolves to void.
     */
    async deleteFile(request, response) {
        const currentUser = request.session.user

        if ( ! currentUser ) {
            throw new ControllerError(403, 'not-authorized', `Must have a logged in user to delete a file.`)
        }

        const id = this.schema.properties.id.clean(request.params.id)
        const validationErrors = this.schema.properties.id.validate(id)
        if ( validationErrors.length > 0 ) {
            const errorString = validationErrors.reduce((string, error) => `${string}\n${error.message}`, '')
            const logString = validationErrors.reduce((string, error) => `${string}\n${error.log}`, '')
            throw new ControllerError(400, 'invalid',
                `User attempted to delete File with invalid id: ${logString}`,
                errorString)
        }

        const existing = await this.fileDAO.getFileById(id)
        if ( existing === null || existing === undefined ) {
            throw new ControllerError(404, 'not-found', `File ${request.params.id} not found!`)
        }

        const canDeleteFile = await this.permissionService.can(currentUser, 'delete', 'File', { file: existing })
        if ( canDeleteFile !== true ) {
            throw new ControllerError(403, 'not-authorized',
                `User(${currentUser.id}) attempting to delete File(${existing.id}, which they don't own.`,
                `You are not allowed to delete a file you don't own.`)
        }

        // NOTE: We don't need to worry about files in use as profile images,
        // because the database constraint will simply set the users.file_id
        // field to null when the file is deleted.

        await this.fileService.deleteFile(existing)

        return response.status(200).json({
            entity: {
                id: id
            },
            relations: {}
        })
    }
}
