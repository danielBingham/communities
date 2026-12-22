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
import { MinusIcon, PlusIcon } from '@heroicons/react/24/solid'

import '../theme.css'
import './AboutQuestion.css'

/**
 * A question with a short answer that always shows, and a full answer that
 * opens beneath it.
 *
 * Only the question is the button, so a screen reader announces a short
 * label, and the short answer can hold links.  The full answer is
 * always in the page, hidden while closed, so it's there for search engines
 * and the page's own search.
 *
 * @param {Object} props
 * @param {string} props.id The question's id, which a link can point to
 * (`#id`).
 * @param {string} props.question The question.
 * @param {JSX.Element|string} props.shortAnswer A one or two sentence
 * answer: text and links, since it shows in a paragraph.
 * @param {boolean} props.isOpen Whether the full answer shows.
 * @param {Function} props.onToggle Called when the question is clicked, to
 * open or close it.
 * @param {number} [props.level=3] The question's heading level.
 * @param {JSX.Element|JSX.Element[]} props.children The full answer.
 *
 * @returns {JSX.Element}
 */
const AboutQuestion = function({ id, question, shortAnswer, isOpen, onToggle, level, children }) {
    const Heading = `h${ level >= 1 && level <= 6 ? level : 3 }`
    const answerId = `${id}-answer`

    return (
        <div id={id} className={`about-question ${ isOpen ? 'about-question--open' : '' }`}>
            <Heading className="about-question__heading">
                <button
                    type="button"
                    className="about-question__button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={onToggle}
                >
                    <span className="about-question__question">{ question }</span>
                    <span className="about-question__toggle" aria-hidden="true">
                        <span className="about-question__toggle-label">{ isOpen ? 'Hide' : 'Full answer' }</span>
                        <span className="about-question__toggle-icon">{ isOpen ? <MinusIcon /> : <PlusIcon /> }</span>
                    </span>
                </button>
            </Heading>
            <p className="about-question__short">{ shortAnswer }</p>
            <div id={answerId} className="about-question__answer" hidden={! isOpen}>
                { children }
            </div>
        </div>
    )
}

export default AboutQuestion
