import { resetBlocklistSlice } from '/state/Blocklist'
import { resetCommentReactionSlice } from '/state/CommentReaction'
import { resetContributionSlice } from '/state/Contribution'
import { resetFileSlice } from '/state/File'
import { resetGroupSlice } from '/state/Group'
import { resetGroupMemberSlice } from '/state/GroupMember'
import { resetGroupModerationSlice } from '/state/GroupModeration'
import { resetGroupSubscriptionSlice } from '/state/GroupSubscription'
import { resetLinkPreviewSlice } from '/state/LinkPreview'
import { resetMutualsSlice } from '/state/Mutuals'
import { resetNewsSlice } from '/state/News'
import { resetPostSlice } from '/state/Post'
import { resetPostCommentSlice } from '/state/PostComment'
import { resetPostReactionSlice } from '/state/PostReaction'
import { resetPostSubscriptionSlice } from '/state/PostSubscription'
import { resetSiteModerationSlice } from '/state/SiteModeration'
import { resetUserSlice } from '/state/User'
import { resetUserRelationshipSlice } from '/state/UserRelationship'

export const resetEntities = function() {
    return function(dispatch, getState) {
        dispatch(resetBlocklistSlice())
        dispatch(resetCommentReactionSlice())
        dispatch(resetContributionSlice())
        dispatch(resetFileSlice())
        dispatch(resetGroupSlice())
        dispatch(resetGroupMemberSlice())
        dispatch(resetGroupModerationSlice())
        dispatch(resetGroupSubscriptionSlice())
        dispatch(resetLinkPreviewSlice())
        dispatch(resetMutualsSlice())
        dispatch(resetNewsSlice())
        dispatch(resetPostSlice())
        dispatch(resetPostCommentSlice())
        dispatch(resetPostReactionSlice())
        dispatch(resetPostSubscriptionSlice())
        dispatch(resetSiteModerationSlice())
        dispatch(resetUserSlice())
        dispatch(resetUserRelationshipSlice())
    }
}
