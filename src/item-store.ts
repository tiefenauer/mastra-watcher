import type { Client } from '@libsql/client'
import { itemSchema, type Item } from './item.ts'

export type SaveResult = { new: number; changed: number; unchanged: number }

const createItems = `
  CREATE TABLE IF NOT EXISTS items (
    id          TEXT PRIMARY KEY,
    source      TEXT NOT NULL,
    kind        TEXT NOT NULL,
    threadId    TEXT NOT NULL,
    parentId    TEXT,
    author      TEXT NOT NULL,
    title       TEXT,
    text        TEXT NOT NULL,
    url         TEXT NOT NULL,
    linkedUrl   TEXT,
    publishedAt TEXT NOT NULL,
    firstSeenAt TEXT NOT NULL,
    lastSeenAt  TEXT NOT NULL
  )`

// Which topics an item was found for. A thread can belong to several.
const createItemTopics = `
  CREATE TABLE IF NOT EXISTS item_topics (
    itemId  TEXT NOT NULL REFERENCES items (id),
    topicId TEXT NOT NULL,
    PRIMARY KEY (itemId, topicId)
  )`

// The primary key prevents duplicates. A known item is overwritten, except for firstSeenAt.
const upsert = `
  INSERT INTO items VALUES (
    :id, :source, :kind, :threadId, :parentId, :author, :title, :text, :url,
    :linkedUrl, :publishedAt, :now, :now
  )
  ON CONFLICT (id) DO UPDATE SET
    source = excluded.source, kind = excluded.kind, threadId = excluded.threadId,
    parentId = excluded.parentId, author = excluded.author, title = excluded.title,
    text = excluded.text, url = excluded.url, linkedUrl = excluded.linkedUrl,
    publishedAt = excluded.publishedAt, lastSeenAt = excluded.lastSeenAt`

/**
 * Saves all items or none, and records the topic they were found for.
 * Saving the same items again changes only lastSeenAt.
 */
export async function saveItems(
  db: Client, items: Item[], topicId: string, now = new Date(),
): Promise<SaveResult> {
  await db.batch([createItems, createItemTopics], 'write')
  const result: SaveResult = { new: 0, changed: 0, unchanged: 0 }
  const tx = await db.transaction('write')
  try {
    for (const item of items) {
      const { rows } = await tx.execute({ sql: 'SELECT * FROM items WHERE id = ?', args: [item.id] })
      if (!rows[0]) result.new++
      else if (isSame(itemSchema.parse(rows[0]), item)) result.unchanged++
      else result.changed++
      await tx.execute({ sql: upsert, args: { ...item, now: now.toISOString() } })
      await tx.execute({
        sql: 'INSERT INTO item_topics VALUES (?, ?) ON CONFLICT DO NOTHING',
        args: [item.id, topicId],
      })
    }
    await tx.commit()
  } finally {
    tx.close() // Rolls back if the commit was not reached.
  }
  return result
}

function isSame(a: Item, b: Item): boolean {
  return (Object.keys(itemSchema.shape) as (keyof Item)[]).every(key => a[key] === b[key])
}
