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

// jsdom doesn't provide TextEncoder or TextDecoder, which react-router 7
// uses when it loads. Give the jsdom tests Node's.
const { TextEncoder, TextDecoder } = require('node:util')

if ( typeof globalThis.TextEncoder === 'undefined' ) {
    globalThis.TextEncoder = TextEncoder
}
if ( typeof globalThis.TextDecoder === 'undefined' ) {
    globalThis.TextDecoder = TextDecoder
}
