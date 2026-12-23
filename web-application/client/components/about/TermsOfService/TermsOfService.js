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
import { Fragment } from 'react'

import { TERMS_OF_SERVICE } from './TermsOfServiceContent'

import './TermsOfService.css'

/**
 * The Terms of Service, set plainly, for the notice that asks users to
 * accept them.  The Terms page sets the same text with AboutDocument.
 *
 * @returns {JSX.Element}
 */
const TermsOfService = function() {
    return (
        <article className="tos">
            <h1>{ TERMS_OF_SERVICE.documentTitle }</h1>
            <p>Effective Date: { TERMS_OF_SERVICE.effective }</p>
            { TERMS_OF_SERVICE.intro }
            { TERMS_OF_SERVICE.sections.map((section) => (
                <Fragment key={section.id}>
                    <h2>{ section.number }. { section.title }</h2>
                    { section.short && <p><strong>Short version:</strong> <em>{ section.short }</em></p> }
                    { section.body }
                </Fragment>
            ))}
        </article>
    )
}

export default TermsOfService
