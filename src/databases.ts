import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// Absolute, set by the npm scripts: `mastra dev` runs in another folder, so a
// relative path would silently create a second database.
const dir = process.env.WATCHER_DATA_DIR
if (!dir) throw new Error('WATCHER_DATA_DIR is not set. Start the app with `npm run dev`.')

/** Mastra's own data, such as workflow runs. Can be deleted without losing items. */
export const mastraDbUrl = pathToFileURL(join(dir, 'mastra.db')).href

/** What the Watcher collected. */
export const watcherDbUrl = pathToFileURL(join(dir, 'watcher.db')).href
