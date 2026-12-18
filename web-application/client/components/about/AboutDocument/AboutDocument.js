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
import { useLayoutEffect, useRef, useState } from 'react'

import { ArrowUpIcon } from '@heroicons/react/24/solid'

import AboutMasthead from '/components/about/AboutMasthead'

import '../theme.css'
import './AboutDocument.css'

/**
 * How many words a minute a reader gets through, for the reading time.
 */
const WORDS_PER_MINUTE = 230

/**
 * Get the label over a section's title: "Section A" or "Article I".
 *
 * @param {string} [numbering] The document's numbering: 'section' or
 * 'article'.
 * @param {string} [number] The section's number.
 *
 * @returns {string|null} The label, or null for an unnumbered section.
 */
export const getSectionLabel = function(numbering, number) {
    if ( ! number ) {
        return null
    }
    return numbering === 'article' ? `Article ${number}` : `Section ${number}`
}

/**
 * Get a section's number as the contents list shows it: "A." or "Article I".
 *
 * @param {string} [numbering] The document's numbering: 'section' or
 * 'article'.
 * @param {string} [number] The section's number.
 *
 * @returns {string} The number, or '' for an unnumbered section.
 */
export const getContentsNumber = function(numbering, number) {
    if ( ! number ) {
        return ''
    }
    return numbering === 'article' ? `Article ${number}` : `${number}.`
}

/**
 * Count the words in some text.
 *
 * @param {string} text The text.
 *
 * @returns {number} How many words it has.
 */
export const countWords = function(text) {
    return text.split(/\s+/).filter((word) => word !== '').length
}

/**
 * A legal document on the About pages, set for reading: an AboutMasthead with
 * its title and when it took effect, its introduction, a list of its
 * contents, then its sections.  A section's short version, where it has
 * one, is set apart from its text, since it isn't binding.
 *
 * @param {Object} props
 * @param {Object} props.document The document: see TermsOfServiceContent.js
 * for its fields.
 *
 * @returns {JSX.Element}
 */
const AboutDocument = function({ document }) {
    const documentRef = useRef(null)
    const [ minutes, setMinutes ] = useState(null)

    // The reading time, from the document's own text, so it stays right as
    // the document changes.
    useLayoutEffect(() => {
        if ( documentRef.current === null ) {
            return
        }
        const text = Array.from(documentRef.current.querySelectorAll('.about-document__text'))
            .map((element) => element.textContent)
            .join(' ')
        setMinutes(Math.max(1, Math.round(countWords(text) / WORDS_PER_MINUTE)))
    }, [ document ])

    const headingId = `${document.id}-heading`
    const numbering = document.numbering ? document.numbering : 'none'

    return (
        <div className="about-document">
            <AboutMasthead headingId={headingId} title={document.title}>
                <p className="about-document__meta">
                    <span>Effective { document.effective }</span>
                    { minutes !== null && (
                        <>
                            <span className="about-document__dot" aria-hidden="true">·</span>
                            <span>About { minutes } { minutes === 1 ? 'minute' : 'minutes' } to read</span>
                        </>
                    )}
                </p>
            </AboutMasthead>

            <article ref={documentRef} className="about-document__document" aria-labelledby={headingId}>
                <div className="about-document__text about-document__intro">
                    { document.intro }
                </div>

                <nav id="contents" className={`about-document__contents about-document__contents--${numbering}`} aria-labelledby="contents-heading">
                    <h2 id="contents-heading" className="about-document__contents-heading">Contents</h2>
                    <ol>
                        { document.sections.map((section) => (
                            <li key={section.id}>
                                <a href={`#${section.id}`}>
                                    <span className="about-document__contents-number">{ getContentsNumber(document.numbering, section.number) }</span>
                                    <span>{ section.title }</span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                { document.sections.map((section) => {
                    const label = getSectionLabel(document.numbering, section.number)
                    return (
                        <section key={section.id} id={section.id} className="about-document__section" aria-labelledby={`${section.id}-heading`}>
                            <h2 id={`${section.id}-heading`} className="about-document__heading">
                                { label && <span className="about-document__number">{ label }</span> }
                                <span className="about-document__title">{ section.title }</span>
                            </h2>
                            { section.short && (
                                <div className="about-document__short">
                                    <p className="about-document__short-label">Short version</p>
                                    <p className="about-document__text about-document__short-text">{ section.short }</p>
                                </div>
                            )}
                            <div className="about-document__text">
                                { section.body }
                            </div>
                            <a className="about-document__to-contents" href="#contents">
                                <ArrowUpIcon aria-hidden="true" />Back to contents
                            </a>
                        </section>
                    )
                })}
            </article>
        </div>
    )
}

export default AboutDocument
