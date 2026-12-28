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

/**
 * The origins our own clients run on: the web client's host, and the pages
 * the iOS (`capacitor://localhost`) and Android (`https://localhost`) apps
 * serve themselves.  CORS and the WebSocket both use it, so that a site one
 * of them refuses can't get in through the other.
 *
 * @param {Core} core The core, for its configuration.
 *
 * @returns {string[]} The origins, as browsers send them in `Origin`.
 */
const getAllowedOrigins = function(core) {
    return [ new URL(core.config.host).origin, 'capacitor://localhost', 'https://localhost' ]
}

module.exports = {
    getAllowedOrigins: getAllowedOrigins
}
