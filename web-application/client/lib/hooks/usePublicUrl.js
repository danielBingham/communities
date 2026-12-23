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
import { useSelector } from 'react-redux'

import logger from '/logger'

/**
 * Get the address of a file in public/ on the site's host.  Files in public/
 * aren't in the apps' bundle, so the apps have to load them from the host.
 *
 * @param {string} host The site's host, from the system state.
 * @param {string} path The file's path in public/.
 *
 * @returns {string} The file's address, or `path` if `host` isn't a valid
 * base.
 */
export const getPublicUrl = function(host, path) {
    try {
        return new URL(path, host).href
    } catch (error) {
        logger.error(error)
        return path
    }
}

/**
 * Get a function that gives the address of a file in public/ on the site's
 * host: see getPublicUrl.
 *
 * @returns {function(string): string} Takes the file's path in public/, and
 * gives its address.
 */
export const usePublicUrl = function() {
    const host = useSelector((state) => state.system.host)
    return (path) => getPublicUrl(host, path)
}
