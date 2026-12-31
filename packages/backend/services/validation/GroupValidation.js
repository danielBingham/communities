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

const { util, schema } = require('@communities/shared')

const GroupDAO = require('../../daos/GroupDAO')

const FileService = require('../FileService')

const ServiceError = require('../../errors/ServiceError')

module.exports = class GroupValidation {

    constructor(core, validationService) {
        this.core = core
        this.validationService = validationService

        this.groupDAO = new GroupDAO(core)

        this.fileService = new FileService(core)

        this.groupSchema = new schema.GroupSchema()
    }

    /**
     * Check a group before it's created or edited: its fields, the things it
     * refers to, and that they fit together.
     *
     * @param {User} currentUser The user creating or editing the group.
     * @param {Object} group The group, or the fields of it that are changing.
     * @param {Group} [existing] The group as it is now, if it's being edited.
     *
     * @returns {Promise<Object[]>} What's wrong with it, as `{ type, log,
     * message }`: `message` is for the user. Empty if it's valid.
     */
    async validateGroup(currentUser, group, existing) {
        const errors = []

        if ( existing && group.id !== existing.id ) {
            throw new ServiceError('entity-mismatch',
                `Wrong 'existing' entity.`)
        }

        // Do basic validation the fields.
        const validationErrors = this.groupSchema.validate(group, existing)
        if ( validationErrors.all.length > 0 ) {
            errors.push(...validationErrors.all)
        }

        // If we have invalid fields set, then we don't need to go any further.
        if ( errors.length > 0 ) {
            return errors
        }

        let parentGroup = null
        if ( util.objectHas(group, 'parentId' ) ) {
            if ( ! existing ) {
                if ( group.parentId !== null ) {
                    parentGroup = await this.groupDAO.getGroupById(group.parentId)
                    if ( parentGroup === null ) {
                        errors.push({
                            type: 'parentId:not-found',
                            log: `Couldn't find parent Group(${group.parentId}).`,
                            message: `Couldn't find that parent Group.`
                        })
                    }
                }
            } else {
                if ( group.parentId !== existing.parentId ) {
                    errors.push({
                        type: 'parentId:not-authorized',
                        log: `User attempting to update Group.parentId.`,
                        message: `You may not change the parent Group.`
                    })
                } else {
                    if ( group.parentId !== null ) {
                        // We'll need this for consistency validation later.
                        parentGroup = await this.groupDAO.getGroupById(group.parentId)
                    }
                }
            }
        }

        if ( util.objectHas(group, 'fileId') ) {
            // fileId may be null.
            if ( group.fileId !== null ) {
                const fileResults = await this.core.database.query(`
                    SELECT id, user_id, state FROM files WHERE id = $1
                `, [ group.fileId ])

                if ( fileResults.rows.length <= 0 ) {
                    errors.push({
                        type: 'fileId:not-found',
                        log: `Did not file File(${group.fileId}).`,
                        message: `The file you attached is missing.`
                    })
                }

                // We only want to check for ownership and usage if we know the
                // file exists.
                else {
                    // Ensure the user owns the file they are attaching. We
                    // only need to check this when they are uploading a new
                    // file.  If the file isn't changing, then they won't
                    // necessarily owned it (might be another admins).
                    if ( ( existing === null || existing === undefined || existing?.fileId !== group.fileId) && fileResults.rows[0].user_id !== currentUser.id ) {
                        errors.push({
                            type: 'files:not-authorized',
                            log: `User attempting to attach files they do not own to their group.`,
                            message: `You may only attach files you have uploaded.`
                        })
                    }

                    // We only want to check usage if we know the user owns the
                    // file.
                    else {

                        const usage = await this.fileService.getUsageByFileId(group.fileId)
                        if ( usage !== null ) {
                            // If this is a new group and the file is in use, then conflict.
                            if ( existing === null || existing === undefined ) {
                                errors.push({
                                    type: 'files:conflict',
                                    log: `User attempting to attach file to group, but file is in use.`,
                                    message: `You may not attach files that are already in use.`
                                })
                            }
                            // If this is not a new group, then the usage must
                            // be for this group (and only this group).
                            else if ( usage.groupId !== existing.id
                                || usage.postId !== null
                                || usage.userId !== null
                                || usage.linkPreviewId !== null
                                || usage.parentId !== null
                            ) {
                                errors.push({
                                    type: 'files:conflict',
                                    log: `User attempting to attach file to group, but file is in use.`,
                                    message: `You may not attach files that are already in use.`
                                })
                            }
                        }

                        // As for a post's files (see PostValidation), the
                        // group's image has to be there when it's saved, so
                        // that it's what people see and moderators judge. That
                        // goes for one the group already has too.
                        const file = fileResults.rows[0]
                        if ( file.state === 'pending' || file.state === 'processing' ) {
                            errors.push({
                                type: 'files:unfinished',
                                log: `User attempting to attach a file that is still uploading or processing to their group: File(${file.id}) is '${file.state}'.`,
                                message: `The group's image is still uploading or processing. Please wait for it to finish before saving.`
                            })
                        }
                    }
                }

            }
        }

        // If we have invalid fields set, then we don't need to go any further.
        if ( errors.length > 0 ) {
            return errors
        }

        // ======== Multi-field Consistency Enforcement =======================

        // We need to ensure that type is valid in the parent/child content.
        // We'll reuse `parentGroup` set above.
        //
        // Type cannot be null, and we've already enforced that by the time
        // we've gotten here.
        if ( util.objectHas(group, 'type') ) {
            if ( existing && existing.type !== group.type ) {
                errors.push({
                    type: 'type:invalid',
                    log: `User attempting to update group type.`,
                    message: `Group.type may not be updated.`
                })
            } else if ( ! existing ) {
                // These are subgroup types that may only be set for a subgroup.
                if (
                    ( group.type === 'private-open' || group.type === 'hidden-open' || group.type === 'hidden-private' )
                    && parentGroup === null
                ) {
                    errors.push({
                        type: 'type:invalid',
                        log: `User attempting to create a subgroup without a parent.`,
                        message: `You must include Group.parentId to create a subgroup.`
                    })
                }

                if ( parentGroup !== null ) {

                    if ( parentGroup.type === 'open' ) {
                        const validChildTypes = [ 'open', 'private', 'hidden' ]

                        if ( ! validChildTypes.includes(group.type) ) {
                            errors.push({
                                type: 'type:invalid',
                                log: `User attempting to create a subgroup of an open group with invalid type '${group.type}'.`,
                                message: `Valid types for 'open' groups are ${validChildTypes.join(',')}.`
                            })
                        }
                    }

                    else if ( parentGroup.type.startsWith('private') ) {
                        const validChildTypes = [ 'private-open', 'private', 'hidden' ]

                        if ( ! validChildTypes.includes(group.type) ) {
                            errors.push({
                                type: 'type:invalid',
                                log: `User attempting to create a subgroup of a '${parentGroup.type}' group with invalid type '${group.type}'.`,
                                message: `Valid types for '${parentGroup.type}' groups are ${validChildTypes.join(',')}.`
                            })
                        }
                    }

                    else if ( parentGroup.type.startsWith('hidden') ) {
                        const validChildTypes = [ 'hidden-open', 'hidden-private', 'hidden' ]

                        if ( ! validChildTypes.includes(group.type) ) {
                            errors.push({
                                type: 'type:invalid',
                                log: `User attempting to create a subgroup of a '${parentGroup.type}' group with invalid type '${group.type}'.`,
                                message: `Valid types for '${parentGroup.type}' groups are ${validChildTypes.join(',')}.`
                            })
                        }
                    }
                }
            }
        }

        return errors
    }

}
