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
import AboutDocument from '/components/about/AboutDocument'

import { TERMS_OF_SERVICE } from '/components/about/TermsOfService/TermsOfServiceContent'

/**
 * The Terms of Service page.
 *
 * @returns {JSX.Element}
 */
const TermsOfServiceView = function() {
    return (
        <AboutDocument document={TERMS_OF_SERVICE} />
    )
}

export default TermsOfServiceView
